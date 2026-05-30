/**
 * Multi-Factor Authentication (MFA)
 * TOTP, SMS, and Email-based 2FA
 */

import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { User } from '../models/user';
import { sendSMS } from '../services/sms';
import { sendEmail } from '../services/email';

interface MFASetupResult {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

interface MFAVerificationResult {
  success: boolean;
  message?: string;
}

/**
 * Generate TOTP secret for user
 */
export async function generateTOTPSecret(userId: string): Promise<MFASetupResult> {
  const secret = speakeasy.generateSecret({
    name: 'EDUNET Enterprise',
    issuer: 'EDUNET',
    length: 32
  });

  // Generate QR code
  const qrCode = await QRCode.toDataURL(secret.otpauth_url);

  // Generate backup codes
  const backupCodes = Array.from({ length: 10 }, () => 
    generateBackupCode()
  );

  // Save to user
  await User.findByIdAndUpdate(userId, {
    mfaSecret: secret.base32,
    mfaBackupCodes: backupCodes,
    mfaEnabled: true
  });

  return {
    secret: secret.base32,
    qrCode,
    backupCodes
  };
}

/**
 * Verify TOTP token
 */
export function verifyTOTP(secret: string, token: string): boolean {
  return speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token,
    window: 2
  });
}

/**
 * Verify backup code
 */
export async function verifyBackupCode(userId: string, code: string): Promise<boolean> {
  const user = await User.findById(userId);
  
  if (!user || !user.mfaBackupCodes) {
    return false;
  }

  const codeIndex = user.mfaBackupCodes.indexOf(code);
  
  if (codeIndex === -1) {
    return false;
  }

  // Remove used backup code
  user.mfaBackupCodes.splice(codeIndex, 1);
  await user.save();

  return true;
}

/**
 * Send SMS verification code
 */
export async function sendSMSVerificationCode(userId: string, phoneNumber: string): Promise<void> {
  const code = generateVerificationCode();
  
  // Store code in Redis with expiration
  const redis = require('../cache/redis');
  await redis.set(`mfa:sms:${userId}`, code, 'EX', 300); // 5 minutes

  // Send SMS
  await sendSMS(phoneNumber, `Your EDUNET verification code is: ${code}`);
}

/**
 * Verify SMS code
 */
export async function verifySMSCode(userId: string, code: string): Promise<boolean> {
  const redis = require('../cache/redis');
  const storedCode = await redis.get(`mfa:sms:${userId}`);
  
  if (!storedCode) {
    return false;
  }

  const isValid = storedCode === code;
  
  if (isValid) {
    await redis.del(`mfa:sms:${userId}`);
  }

  return isValid;
}

/**
 * Send email verification code
 */
export async function sendEmailVerificationCode(userId: string, email: string): Promise<void> {
  const code = generateVerificationCode();
  
  // Store code in Redis with expiration
  const redis = require('../cache/redis');
  await redis.set(`mfa:email:${userId}`, code, 'EX', 300); // 5 minutes

  // Send email
  await sendEmail(email, 'EDUNET Verification Code', `
    Your EDUNET verification code is: ${code}
    
    This code will expire in 5 minutes.
    
    If you did not request this code, please ignore this email.
  `);
}

/**
 * Verify email code
 */
export async function verifyEmailCode(userId: string, code: string): Promise<boolean> {
  const redis = require('../cache/redis');
  const storedCode = await redis.get(`mfa:email:${userId}`);
  
  if (!storedCode) {
    return false;
  }

  const isValid = storedCode === code;
  
  if (isValid) {
    await redis.del(`mfa:email:${userId}`);
  }

  return isValid;
}

/**
 * Disable MFA for user
 */
export async function disableMFA(userId: string): Promise<void> {
  await User.findByIdAndUpdate(userId, {
    mfaSecret: null,
    mfaBackupCodes: [],
    mfaEnabled: false
  });
}

/**
 * Check if MFA is enabled for user
 */
export async function isMFAEnabled(userId: string): Promise<boolean> {
  const user = await User.findById(userId);
  return user?.mfaEnabled || false;
}

/**
 * Get MFA status for user
 */
export async function getMFAStatus(userId: string): Promise<{
  enabled: boolean;
  method?: 'totp' | 'sms' | 'email';
}> {
  const user = await User.findById(userId);
  
  if (!user) {
    return { enabled: false };
  }

  return {
    enabled: user.mfaEnabled || false,
    method: user.mfaSecret ? 'totp' : user.phone ? 'sms' : 'email'
  };
}

/**
 * Generate backup code
 */
function generateBackupCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
    if (i === 3 || i === 5) code += '-';
  }
  return code;
}

/**
 * Generate verification code
 */
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * MFA verification middleware
 */
export function requireMFA(method: 'totp' | 'sms' | 'email' = 'totp') {
  return async (req, res, next) => {
    const user = req.user;
    
    if (!user.mfaEnabled) {
      return next();
    }

    const mfaToken = req.headers['x-mfa-token'];
    
    if (!mfaToken) {
      return res.status(403).json({
        error: true,
        message: 'MFA token required',
        mfaRequired: true,
        mfaMethod: method
      });
    }

    let verified = false;

    switch (method) {
      case 'totp':
        verified = verifyTOTP(user.mfaSecret, mfaToken);
        break;
      case 'sms':
        verified = await verifySMSCode(user.id, mfaToken);
        break;
      case 'email':
        verified = await verifyEmailCode(user.id, mfaToken);
        break;
    }

    if (!verified) {
      return res.status(403).json({
        error: true,
        message: 'Invalid MFA token'
      });
    }

    next();
  };
}
