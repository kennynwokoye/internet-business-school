import express from 'express';
import { supabase } from '../config/supabase';
import { logger } from '../utils/logger';
import { asyncHandler } from '../middleware/errorHandler';
import { requireAdmin, verifyCronSecret } from '../middleware/auth';
import { processAffiliatePayouts } from '../jobs/affiliatePayouts';
import { sendAbandonedCartReminders } from '../jobs/abandonedCarts';
import { generateCertificate } from '../jobs/certificates';
import { cleanupExpiredClicks } from '../jobs/cleanup';

const router = express.Router();

// Process affiliate payouts (admin only)
router.post('/affiliate-payouts', requireAdmin, asyncHandler(async (req, res) => {
  const result = await processAffiliatePayouts();
  res.json({
    success: true,
    message: `Processed ${result.processed} payouts, failed: ${result.failed}`,
    ...result
  });
}));

// Send abandoned cart reminders (cron job)
router.post('/abandoned-cart-reminders', verifyCronSecret, asyncHandler(async (req, res) => {
  const result = await sendAbandonedCartReminders();
  res.json({
    success: true,
    message: `Sent ${result.sent} reminders, failed: ${result.failed}`,
    ...result
  });
}));

// Generate certificate for user (authenticated)
router.post('/generate-certificate', asyncHandler(async (req, res) => {
  const { enrollmentId } = req.body;

  if (!enrollmentId) {
    return res.status(400).json({ error: 'Enrollment ID is required' });
  }

  // Verify enrollment belongs to user
  const { data: enrollment, error: enrollmentError } = await supabase
    .from('enrollments')
    .select('*, courses(title)')
    .eq('id', enrollmentId)
    .eq('user_id', req.user?.id)
    .single();

  if (enrollmentError || !enrollment) {
    return res.status(404).json({ error: 'Enrollment not found' });
  }

  if (enrollment.progress < 100) {
    return res.status(400).json({ error: 'Course must be 100% complete to generate certificate' });
  }

  const certificateUrl = await generateCertificate(enrollment);
  
  res.json({
    success: true,
    certificateUrl,
    message: 'Certificate generated successfully'
  });
}));

// Cleanup expired affiliate clicks (cron job)
router.post('/cleanup-expired-clicks', verifyCronSecret, asyncHandler(async (req, res) => {
  const result = await cleanupExpiredClicks();
  res.json({
    success: true,
    message: `Cleaned up ${result.deleted} expired clicks`,
    deleted: result.deleted
  });
}));

// Update course student counters (cron job)
router.post('/update-course-counters', verifyCronSecret, asyncHandler(async (req, res) => {
  try {
    // Get all courses
    const { data: courses, error: coursesError } = await supabase
      .from('courses')
      .select('id, course_id');

    if (coursesError) {
      throw coursesError;
    }

    let updated = 0;

    for (const course of courses) {
      // Count active enrollments
      const { count, error: countError } = await supabase
        .from('enrollments')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', course.id)
        .eq('status', 'active');

      if (countError) {
        logger.error(`Error counting enrollments for course ${course.course_id}:`, countError);
        continue;
      }

      // Update course student counter
      const { error: updateError } = await supabase
        .from('courses')
        .update({ 
          student_counter: count || 0,
          total_students: count || 0
        })
        .eq('id', course.id);

      if (updateError) {
        logger.error(`Error updating student count for course ${course.course_id}:`, updateError);
        continue;
      }

      updated++;
    }

    res.json({
      success: true,
      message: `Updated student counters for ${updated} courses`,
      updated
    });
  } catch (error) {
    logger.error('Error updating course counters:', error);
    res.status(500).json({ error: 'Failed to update course counters' });
  }
}));

// Health check for jobs
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'background-jobs',
    timestamp: new Date().toISOString(),
  });
});

export default router;