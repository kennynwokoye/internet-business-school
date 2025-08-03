import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { supabase } from '../config/supabase';
import { logger } from '../utils/logger';

export async function generateCertificate(enrollment: any): Promise<string> {
  try {
    // Get user and course details
    const { data: user } = await supabase
      .from('users')
      .select('display_name, email')
      .eq('id', enrollment.user_id)
      .single();

    const { data: course } = await supabase
      .from('courses')
      .select('title')
      .eq('id', enrollment.course_id)
      .single();

    if (!user || !course) {
      throw new Error('User or course not found');
    }

    // Create PDF document
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([841.89, 595.28]); // A4 landscape

    // Load fonts
    const titleFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const bodyFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const nameFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Define colors
    const primaryColor = rgb(0.094, 0.133, 0.157); // Dark Jungle Green #182228
    const secondaryColor = rgb(0.667, 0.482, 0.345); // Café Au Lait #AA7B58
    const textColor = rgb(0.2, 0.2, 0.2);

    // Certificate background (simple border)
    page.drawRectangle({
      x: 50,
      y: 50,
      width: 741.89,
      height: 495.28,
      borderColor: primaryColor,
      borderWidth: 3,
    });

    page.drawRectangle({
      x: 65,
      y: 65,
      width: 711.89,
      height: 465.28,
      borderColor: secondaryColor,
      borderWidth: 1,
    });

    // Header
    page.drawText('CERTIFICATE OF COMPLETION', {
      x: 421 - (titleFont.widthOfTextAtSize('CERTIFICATE OF COMPLETION', 28) / 2),
      y: 450,
      size: 28,
      font: titleFont,
      color: primaryColor,
    });

    // Subtitle
    page.drawText('Internet Business School', {
      x: 421 - (bodyFont.widthOfTextAtSize('Internet Business School', 18) / 2),
      y: 410,
      size: 18,
      font: bodyFont,
      color: secondaryColor,
    });

    // Main text
    const mainText = 'This is to certify that';
    page.drawText(mainText, {
      x: 421 - (bodyFont.widthOfTextAtSize(mainText, 16) / 2),
      y: 350,
      size: 16,
      font: bodyFont,
      color: textColor,
    });

    // Student name (larger, bold)
    const studentName = user.display_name || user.email;
    page.drawText(studentName, {
      x: 421 - (nameFont.widthOfTextAtSize(studentName, 32) / 2),
      y: 310,
      size: 32,
      font: nameFont,
      color: primaryColor,
    });

    // Draw underline for name
    const nameWidth = nameFont.widthOfTextAtSize(studentName, 32);
    page.drawLine({
      start: { x: 421 - (nameWidth / 2), y: 305 },
      end: { x: 421 + (nameWidth / 2), y: 305 },
      thickness: 2,
      color: secondaryColor,
    });

    // Course completion text
    const completionText = 'has successfully completed the course';
    page.drawText(completionText, {
      x: 421 - (bodyFont.widthOfTextAtSize(completionText, 16) / 2),
      y: 270,
      size: 16,
      font: bodyFont,
      color: textColor,
    });

    // Course name
    const courseName = course.title;
    page.drawText(courseName, {
      x: 421 - (nameFont.widthOfTextAtSize(courseName, 24) / 2),
      y: 230,
      size: 24,
      font: nameFont,
      color: primaryColor,
    });

    // Date
    const completionDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    page.drawText('Date of Completion:', {
      x: 150,
      y: 150,
      size: 12,
      font: bodyFont,
      color: textColor,
    });

    page.drawText(completionDate, {
      x: 150,
      y: 130,
      size: 14,
      font: nameFont,
      color: primaryColor,
    });

    // Certificate ID
    const certificateId = `IBS-${enrollment.id.slice(-8).toUpperCase()}`;
    page.drawText('Certificate ID:', {
      x: 550,
      y: 150,
      size: 12,
      font: bodyFont,
      color: textColor,
    });

    page.drawText(certificateId, {
      x: 550,
      y: 130,
      size: 14,
      font: nameFont,
      color: primaryColor,
    });

    // Signature line
    page.drawText('Director, Internet Business School', {
      x: 421 - (bodyFont.widthOfTextAtSize('Director, Internet Business School', 12) / 2),
      y: 100,
      size: 12,
      font: bodyFont,
      color: textColor,
    });

    page.drawLine({
      start: { x: 350, y: 120 },
      end: { x: 492, y: 120 },
      thickness: 1,
      color: textColor,
    });

    // Save PDF
    const pdfBytes = await pdfDoc.save();
    
    // Upload to Supabase Storage
    const fileName = `certificates/${enrollment.user_id}/${enrollment.id}.pdf`;
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('course-materials')
      .upload(fileName, pdfBytes, {
        contentType: 'application/pdf',
        upsert: true
      });

    if (uploadError) {
      throw uploadError;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('course-materials')
      .getPublicUrl(fileName);

    const certificateUrl = urlData.publicUrl;

    // Update enrollment with certificate URL
    const { error: updateError } = await supabase
      .from('enrollments')
      .update({
        certificate_url: certificateUrl,
        updated_at: new Date().toISOString()
      })
      .eq('id', enrollment.id);

    if (updateError) {
      logger.error('Error updating enrollment with certificate URL:', updateError);
    }

    logger.info(`Generated certificate for user ${enrollment.user_id}, course ${enrollment.course_id}`);
    return certificateUrl;
  } catch (error) {
    logger.error('Error generating certificate:', error);
    throw error;
  }
}