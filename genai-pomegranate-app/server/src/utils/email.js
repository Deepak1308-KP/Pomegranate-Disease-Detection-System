const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = () => {
  // Only create transporter if email is configured
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('⚠️  Email not configured. Email notifications will be skipped.');
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

const sendEmail = async (to, subject, text, html) => {
  const transporter = createTransporter();
  
  if (!transporter) {
    console.log(`📧 Email would be sent to ${to}: ${subject}`);
    return { success: false, message: 'Email not configured' };
  }

  try {
    const info = await transporter.sendMail({
      from: `"Pomegranate Detection App" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html
    });

    console.log('📧 Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email error:', error);
    return { success: false, error: error.message };
  }
};

const sendVerificationEmail = async (userEmail, imageStatus, confidence, diseaseInfo = null) => {
  const subject = imageStatus === 'verified' 
    ? '✅ Your Pomegranate Image Was Verified'
    : '❌ Image Validation Failed';

  const text = imageStatus === 'verified'
    ? `Your pomegranate image has been verified with ${confidence}% confidence.`
    : `Your image did not pass validation. Please upload only pomegranate fruit images.`;

  let html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: ${imageStatus === 'verified' ? '#28a745' : '#dc3545'};">
        ${imageStatus === 'verified' ? '✅ Image Verified' : '❌ Image Rejected'}
      </h2>
      <p>Hello,</p>
      <p>${text}</p>
      ${imageStatus === 'verified' && confidence ? `
        <p><strong>Confidence Score:</strong> ${confidence}%</p>
      ` : ''}
      ${diseaseInfo && diseaseInfo.detected ? `
        <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h3 style="color: #8B0000;">Disease Detection Result</h3>
          <p><strong>Disease:</strong> ${diseaseInfo.disease}</p>
          <p><strong>Severity:</strong> ${diseaseInfo.severity}</p>
          <p><strong>Confidence:</strong> ${diseaseInfo.confidence}%</p>
        </div>
      ` : ''}
      <p>Thank you for using our Pomegranate Detection App!</p>
      <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #666; font-size: 12px;">
        This is an automated email. Please do not reply.
      </p>
    </div>
  `;

  return await sendEmail(userEmail, subject, text, html);
};

const sendWelcomeEmail = async (userEmail, userName) => {
  const subject = 'Welcome to Pomegranate Detection App';
  const text = `Welcome ${userName}! Your account has been created successfully.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #8B0000;">Welcome to Pomegranate Detection App!</h2>
      <p>Hello ${userName},</p>
      <p>Your account has been created successfully. You can now start uploading pomegranate images for disease detection.</p>
      <p>Thank you for joining us!</p>
    </div>
  `;

  return await sendEmail(userEmail, subject, text, html);
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendWelcomeEmail
};

