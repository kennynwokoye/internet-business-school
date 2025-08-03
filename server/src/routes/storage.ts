import express from 'express';
import multer from 'multer';
import sharp from 'sharp';
import { supabase } from '../config/supabase';
import { logger } from '../utils/logger';
import { asyncHandler } from '../middleware/errorHandler';
import { requireAdmin } from '../middleware/auth';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow images and PDFs
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only images and PDFs are allowed'));
    }
  },
});

// Upload profile image
router.post('/upload/profile', upload.single('image'), asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: 'User not authenticated' });
  }

  try {
    // Process image with Sharp
    const processedImage = await sharp(req.file.buffer)
      .resize(400, 400, { 
        fit: 'cover',
        position: 'center'
      })
      .jpeg({ quality: 85 })
      .toBuffer();

    // Generate filename
    const fileName = `profile-images/${userId}/${Date.now()}.jpg`;

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('course-materials')
      .upload(fileName, processedImage, {
        contentType: 'image/jpeg',
        upsert: true
      });

    if (uploadError) {
      throw uploadError;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('course-materials')
      .getPublicUrl(fileName);

    const imageUrl = urlData.publicUrl;

    // Update user profile
    const { error: updateError } = await supabase
      .from('users')
      .update({ profile_image_url: imageUrl })
      .eq('id', userId);

    if (updateError) {
      throw updateError;
    }

    res.json({
      success: true,
      imageUrl,
      message: 'Profile image uploaded successfully'
    });
  } catch (error) {
    logger.error('Error uploading profile image:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
}));

// Upload course thumbnail (admin only)
router.post('/upload/course-thumbnail', requireAdmin, upload.single('image'), asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const { courseId } = req.body;
  if (!courseId) {
    return res.status(400).json({ error: 'Course ID is required' });
  }

  try {
    // Process image
    const processedImage = await sharp(req.file.buffer)
      .resize(800, 450, { 
        fit: 'cover',
        position: 'center'
      })
      .jpeg({ quality: 90 })
      .toBuffer();

    // Generate filename
    const fileName = `course-thumbnails/${courseId}/${Date.now()}.jpg`;

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('course-materials')
      .upload(fileName, processedImage, {
        contentType: 'image/jpeg',
        upsert: true
      });

    if (uploadError) {
      throw uploadError;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('course-materials')
      .getPublicUrl(fileName);

    const imageUrl = urlData.publicUrl;

    // Update course thumbnail
    const { error: updateError } = await supabase
      .from('courses')
      .update({ thumbnail_url: imageUrl })
      .eq('course_id', courseId);

    if (updateError) {
      throw updateError;
    }

    res.json({
      success: true,
      imageUrl,
      message: 'Course thumbnail uploaded successfully'
    });
  } catch (error) {
    logger.error('Error uploading course thumbnail:', error);
    res.status(500).json({ error: 'Failed to upload thumbnail' });
  }
}));

// Upload course material (admin only)
router.post('/upload/course-material', requireAdmin, upload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const { courseId, lessonId, topicId } = req.body;
  if (!courseId || !lessonId || !topicId) {
    return res.status(400).json({ error: 'Course ID, lesson ID, and topic ID are required' });
  }

  try {
    // Generate filename based on file type
    const extension = req.file.originalname.split('.').pop();
    const fileName = `course-materials/${courseId}/${lessonId}/${topicId}/${Date.now()}.${extension}`;

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('course-materials')
      .upload(fileName, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: true
      });

    if (uploadError) {
      throw uploadError;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('course-materials')
      .getPublicUrl(fileName);

    const fileUrl = urlData.publicUrl;

    res.json({
      success: true,
      fileUrl,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      message: 'Course material uploaded successfully'
    });
  } catch (error) {
    logger.error('Error uploading course material:', error);
    res.status(500).json({ error: 'Failed to upload course material' });
  }
}));

// Delete file from storage (admin only)
router.delete('/delete', requireAdmin, asyncHandler(async (req, res) => {
  const { filePath } = req.body;
  
  if (!filePath) {
    return res.status(400).json({ error: 'File path is required' });
  }

  try {
    const { error } = await supabase.storage
      .from('course-materials')
      .remove([filePath]);

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting file:', error);
    res.status(500).json({ error: 'Failed to delete file' });
  }
}));

// Get storage usage (admin only)
router.get('/usage', requireAdmin, asyncHandler(async (req, res) => {
  try {
    // This is a simplified version - in production you might want to implement
    // more detailed storage analytics
    const { data: files, error } = await supabase.storage
      .from('course-materials')
      .list('', {
        limit: 1000,
        offset: 0,
      });

    if (error) {
      throw error;
    }

    const totalFiles = files?.length || 0;
    const totalSize = files?.reduce((sum, file) => sum + (file.metadata?.size || 0), 0) || 0;

    res.json({
      success: true,
      usage: {
        totalFiles,
        totalSize,
        totalSizeFormatted: formatBytes(totalSize)
      }
    });
  } catch (error) {
    logger.error('Error getting storage usage:', error);
    res.status(500).json({ error: 'Failed to get storage usage' });
  }
}));

// Helper function to format bytes
function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export default router;