/**
 * Email Service
 * Send emails for notifications, verification, and alerts
 */

import nodemailer from 'nodemailer';

interface EmailConfig {
  service: string;
  user: string;
  pass: string;
  from: string;
}

/**
 * Create email transporter
 */
function createTransporter() {
  const config: EmailConfig = {
    service: process.env.EMAIL_SERVICE || 'gmail',
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER
  };

  return nodemailer.createTransport({
    service: config.service,
    auth: {
      user: config.user,
      pass: config.pass
    }
  });
}

/**
 * Send email
 */
export async function sendEmail(to: string, subject: string, html: string, text?: string): Promise<void> {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text: text || html.replace(/<[^>]*>/g, ''),
      html
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Failed to send email:', error);
    throw new Error('Failed to send email');
  }
}

/**
 * Send verification code email
 */
export async function sendVerificationCodeEmail(to: string, code: string): Promise<void> {
  const subject = 'EDUNET Verification Code';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .code { font-size: 32px; font-weight: bold; color: #667eea; text-align: center; margin: 20px 0; letter-spacing: 5px; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>EDUNET Enterprise</h1>
        </div>
        <div class="content">
          <h2>Verification Code</h2>
          <p>Your verification code is:</p>
          <div class="code">${code}</div>
          <p>This code will expire in 5 minutes.</p>
          <p>If you did not request this code, please ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; 2024 EDUNET Enterprise. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail(to, subject, html);
}

/**
 * Send welcome email
 */
export async function sendWelcomeEmail(to: string, username: string): Promise<void> {
  const subject = 'Welcome to EDUNET Enterprise';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>EDUNET Enterprise</h1>
        </div>
        <div class="content">
          <h2>Welcome, ${username}!</h2>
          <p>Thank you for joining EDUNET Enterprise. We're excited to have you on board.</p>
          <p>Your account has been successfully created and is ready to use.</p>
          <a href="${process.env.APP_URL || 'http://localhost:5173'}" class="button">Get Started</a>
          <p>If you have any questions, please don't hesitate to contact our support team.</p>
        </div>
        <div class="footer">
          <p>&copy; 2024 EDUNET Enterprise. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail(to, subject, html);
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(to: string, resetToken: string): Promise<void> {
  const resetUrl = `${process.env.APP_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;
  
  const subject = 'Password Reset Request';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>EDUNET Enterprise</h1>
        </div>
        <div class="content">
          <h2>Password Reset Request</h2>
          <p>We received a request to reset your password.</p>
          <a href="${resetUrl}" class="button">Reset Password</a>
          <div class="warning">
            <p><strong>Important:</strong> This link will expire in 1 hour.</p>
          </div>
          <p>If you did not request this password reset, please ignore this email.</p>
        </div>
        <div class="footer">
          <p>&copy; 2024 EDUNET Enterprise. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail(to, subject, html);
}

/**
 * Send MFA setup email
 */
export async function sendMFASetupEmail(to: string, backupCodes: string[]): Promise<void> {
  const subject = 'EDUNET MFA Setup - Backup Codes';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .codes { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; font-family: monospace; }
        .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>EDUNET Enterprise</h1>
        </div>
        <div class="content">
          <h2>MFA Setup - Backup Codes</h2>
          <p>Your two-factor authentication has been successfully enabled.</p>
          <p><strong>Important:</strong> Save these backup codes in a secure location. You can use them to access your account if you lose your authentication device.</p>
          <div class="codes">
            ${backupCodes.map(code => `<div>${code}</div>`).join('')}
          </div>
          <div class="warning">
            <p><strong>Warning:</strong> Each backup code can only be used once.</p>
          </div>
        </div>
        <div class="footer">
          <p>&copy; 2024 EDUNET Enterprise. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail(to, subject, html);
}

/**
 * Send access request notification to admin
 */
export async function sendAccessRequestNotification(
  to: string,
  request: {
    username: string;
    websiteUrl: string;
    reason: string;
    durationMinutes: number;
  }
): Promise<void> {
  const subject = 'New Access Request Pending Approval';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
        .info-item { margin: 10px 0; }
        .label { font-weight: bold; color: #667eea; }
        .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 10px 5px; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>EDUNET Enterprise</h1>
        </div>
        <div class="content">
          <h2>New Access Request</h2>
          <div class="info">
            <div class="info-item">
              <span class="label">User:</span> ${request.username}
            </div>
            <div class="info-item">
              <span class="label">Website:</span> ${request.websiteUrl}
            </div>
            <div class="info-item">
              <span class="label">Reason:</span> ${request.reason}
            </div>
            <div class="info-item">
              <span class="label">Duration:</span> ${request.durationMinutes} minutes
            </div>
          </div>
          <a href="${process.env.APP_URL || 'http://localhost:5173'}/admin/requests" class="button">View Request</a>
        </div>
        <div class="footer">
          <p>&copy; 2024 EDUNET Enterprise. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail(to, subject, html);
}

/**
 * Send access request approved notification
 */
export async function sendRequestApprovedEmail(to: string, details: {
  websiteUrl: string;
  approvedDurationMinutes: number;
  expiresAt: Date
}): Promise<void> {
  const subject = 'Access Request Approved';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
        .info-item { margin: 10px 0; }
        .label { font-weight: bold; color: #10b981; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>EDUNET Enterprise</h1>
        </div>
        <div class="content">
          <h2>Access Request Approved</h2>
          <p>Your request to access <strong>${details.websiteUrl}</strong> has been approved.</p>
          <div class="info">
            <div class="info-item">
              <span class="label">Duration:</span> ${details.approvedDurationMinutes} minutes
            </div>
            <div class="info-item">
              <span class="label">Expires at:</span> ${details.expiresAt.toLocaleString()}
            </div>
          </div>
          <p>You can now access the requested website.</p>
        </div>
        <div class="footer">
          <p>&copy; 2024 EDUNET Enterprise. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail(to, subject, html);
}

/**
 * Send access request rejected notification
 */
export async function sendRequestRejectedEmail(to: string, details: {
  websiteUrl: string;
  reason: string
}): Promise<void> {
  const subject = 'Access Request Rejected';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .reason { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #ef4444; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>EDUNET Enterprise</h1>
        </div>
        <div class="content">
          <h2>Access Request Rejected</h2>
          <p>Your request to access <strong>${details.websiteUrl}</strong> has been rejected.</p>
          <div class="reason">
            <p><strong>Reason:</strong> ${details.reason}</p>
          </div>
          <p>If you believe this is an error, please contact your administrator.</p>
        </div>
        <div class="footer">
          <p>&copy; 2024 EDUNET Enterprise. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail(to, subject, html);
}

/**
 * Send session expired notification
 */
export async function sendSessionExpiredEmail(to: string): Promise<void> {
  const subject = 'Session Expired';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; padding: 12px 30px; background: #f59e0b; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>EDUNET Enterprise</h1>
        </div>
        <div class="content">
          <h2>Session Expired</h2>
          <p>Your access session has expired.</p>
          <p>Please submit a new request to continue accessing the website.</p>
          <a href="${process.env.APP_URL || 'http://localhost:5173'}" class="button">Submit New Request</a>
        </div>
        <div class="footer">
          <p>&copy; 2024 EDUNET Enterprise. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail(to, subject, html);
}

/**
 * Send security alert email
 */
export async function sendSecurityAlertEmail(to: string, alert: {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: Date;
  ipAddress?: string
}): Promise<void> {
  const subject = `Security Alert: ${alert.type}`;
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .alert { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #ef4444; }
        .severity { font-weight: bold; text-transform: uppercase; margin-bottom: 10px; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>EDUNET Enterprise</h1>
        </div>
        <div class="content">
          <h2>Security Alert</h2>
          <div class="alert">
            <div class="severity">Severity: ${alert.severity}</div>
            <div class="type">Type: ${alert.type}</div>
            <div class="message">${alert.message}</div>
            <div class="timestamp">Timestamp: ${alert.timestamp.toLocaleString()}</div>
            ${alert.ipAddress ? `<div class="ip">IP Address: ${alert.ipAddress}</div>` : ''}
          </div>
          <p>If you did not initiate this action, please contact security immediately.</p>
        </div>
        <div class="footer">
          <p>&copy; 2024 EDUNET Enterprise. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail(to, subject, html);
}

/**
 * Validate email address
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
