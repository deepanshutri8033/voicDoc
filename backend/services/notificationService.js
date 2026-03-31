import Notification from '../models/Notification.js';

/**
 * Create an in-app notification
 */
export const createInAppNotification = async ({ userId, type, title, message, relatedAlert, relatedPatient }) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type: type || 'system',
      title,
      message,
      relatedAlert,
      relatedPatient,
    });
    return notification;
  } catch (error) {
    console.error('In-app notification error:', error.message);
    throw error;
  }
};

/**
 * Send SMS alert (simulated — logs to console in dev)
 * In production, integrate with Twilio, MSG91, or similar
 */
export const sendSMSAlert = async ({ phone, message }) => {
  try {
    // Production: integrate with SMS provider
    // const response = await twilioClient.messages.create({ to: phone, body: message, from: '+1...' });

    console.log(`📱 SMS Alert → ${phone}: ${message}`);
    return { success: true, method: 'sms', phone, message, simulated: true };
  } catch (error) {
    console.error('SMS alert error:', error.message);
    throw error;
  }
};

/**
 * Send email alert (simulated — logs to console in dev)
 * In production, integrate with Nodemailer, SendGrid, etc.
 */
export const sendEmailAlert = async ({ email, subject, body }) => {
  try {
    // Production: integrate with email provider
    // await transporter.sendMail({ to: email, subject, html: body });

    console.log(`📧 Email Alert → ${email}: [${subject}] ${body}`);
    return { success: true, method: 'email', email, subject, simulated: true };
  } catch (error) {
    console.error('Email alert error:', error.message);
    throw error;
  }
};

/**
 * Send a multi-channel notification (in-app + optional SMS/email)
 */
export const sendNotification = async ({ userId, phone, email, type, title, message, relatedAlert, relatedPatient, channels = ['inapp'] }) => {
  const results = [];

  if (channels.includes('inapp')) {
    const inApp = await createInAppNotification({ userId, type, title, message, relatedAlert, relatedPatient });
    results.push({ channel: 'inapp', success: true, id: inApp._id });
  }

  if (channels.includes('sms') && phone) {
    const sms = await sendSMSAlert({ phone, message: `${title}: ${message}` });
    results.push({ channel: 'sms', ...sms });
  }

  if (channels.includes('email') && email) {
    const emailResult = await sendEmailAlert({ email, subject: title, body: message });
    results.push({ channel: 'email', ...emailResult });
  }

  return results;
};

export default { createInAppNotification, sendSMSAlert, sendEmailAlert, sendNotification };
