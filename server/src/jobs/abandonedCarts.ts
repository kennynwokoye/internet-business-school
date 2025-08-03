import axios from 'axios';
import { supabase } from '../config/supabase';
import { logger } from '../utils/logger';

interface ReminderResult {
  sent: number;
  failed: number;
  errors: string[];
}

export async function sendAbandonedCartReminders(): Promise<ReminderResult> {
  const result: ReminderResult = {
    sent: 0,
    failed: 0,
    errors: []
  };

  try {
    // Get abandoned carts that need reminders
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const threeDaysAgo = new Date(now.getTime() - 72 * 60 * 60 * 1000);

    // Find carts abandoned 24 hours ago (first reminder) or 72 hours ago (second reminder)
    const { data: abandonedCarts, error: cartsError } = await supabase
      .from('abandoned_carts')
      .select('*, courses(title, price, slug, thumbnail_url)')
      .eq('recovered', false)
      .or(`and(reminder_count.eq.0,created_at.lte.${yesterday.toISOString()}),and(reminder_count.eq.1,created_at.lte.${threeDaysAgo.toISOString()})`)
      .lt('reminder_count', 2); // Max 2 reminders

    if (cartsError) {
      throw cartsError;
    }

    logger.info(`Found ${abandonedCarts.length} abandoned carts to send reminders`);

    for (const cart of abandonedCarts) {
      try {
        const isFirstReminder = cart.reminder_count === 0;
        const templateId = isFirstReminder ? 1 : 2; // Different templates for different reminders

        // Prepare email data
        const emailData = {
          to: [{ email: cart.email }],
          templateId: templateId,
          params: {
            course_title: cart.courses.title,
            course_price: `₦${(cart.courses.price / 100).toLocaleString()}`,
            course_url: `${process.env.NEXT_PUBLIC_APP_URL}/${cart.courses.slug}`,
            course_image: cart.courses.thumbnail_url || `${process.env.NEXT_PUBLIC_APP_URL}/images/default-course.jpg`,
            reminder_number: cart.reminder_count + 1,
            discount_code: isFirstReminder ? 'COMEBACK10' : 'LASTCHANCE15',
            discount_amount: isFirstReminder ? '10%' : '15%'
          }
        };

        // Send email via Brevo
        const emailResponse = await axios.post(
          'https://api.brevo.com/v3/smtp/email',
          emailData,
          {
            headers: {
              'api-key': process.env.BREVO_API_KEY,
              'Content-Type': 'application/json'
            }
          }
        );

        if (emailResponse.status === 201) {
          // Update abandoned cart record
          const { error: updateError } = await supabase
            .from('abandoned_carts')
            .update({
              reminder_count: cart.reminder_count + 1,
              last_reminder_sent: now.toISOString(),
              updated_at: now.toISOString()
            })
            .eq('id', cart.id);

          if (updateError) {
            logger.error('Error updating abandoned cart record:', updateError);
            result.errors.push(`Failed to update record for ${cart.email}`);
          } else {
            result.sent++;
            logger.info(`Sent abandonment reminder #${cart.reminder_count + 1} to ${cart.email} for course ${cart.courses.title}`);
          }
        } else {
          throw new Error(`Email API returned status ${emailResponse.status}`);
        }
      } catch (error: any) {
        result.failed++;
        const errorMessage = `Failed to send reminder to ${cart.email}: ${error.message}`;
        result.errors.push(errorMessage);
        logger.error(errorMessage, error);
      }
    }

    logger.info(`Abandoned cart reminders completed: ${result.sent} sent, ${result.failed} failed`);
    return result;
  } catch (error) {
    logger.error('Error in sendAbandonedCartReminders:', error);
    result.errors.push(`System error: ${error.message}`);
    return result;
  }
}

export async function createAbandonedCart(email: string, courseId: string): Promise<void> {
  try {
    // Check if abandoned cart already exists
    const { data: existingCart } = await supabase
      .from('abandoned_carts')
      .select('id')
      .eq('email', email)
      .eq('course_id', courseId)
      .eq('recovered', false)
      .single();

    if (existingCart) {
      // Update existing cart timestamp
      await supabase
        .from('abandoned_carts')
        .update({
          updated_at: new Date().toISOString()
        })
        .eq('id', existingCart.id);
    } else {
      // Create new abandoned cart record
      await supabase
        .from('abandoned_carts')
        .insert({
          email,
          course_id: courseId,
          reminder_count: 0,
          recovered: false
        });
    }

    logger.info(`Created/updated abandoned cart for ${email} - course ${courseId}`);
  } catch (error) {
    logger.error('Error creating abandoned cart:', error);
  }
}

export async function markCartAsRecovered(email: string, courseId: string): Promise<void> {
  try {
    await supabase
      .from('abandoned_carts')
      .update({
        recovered: true,
        updated_at: new Date().toISOString()
      })
      .eq('email', email)
      .eq('course_id', courseId);

    logger.info(`Marked abandoned cart as recovered for ${email} - course ${courseId}`);
  } catch (error) {
    logger.error('Error marking cart as recovered:', error);
  }
}