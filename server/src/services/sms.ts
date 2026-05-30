/**
 * SMS Service
 * Send SMS verification codes and notifications
 */

import axios from 'axios';

interface SMSConfig {
  provider: 'twilio' | 'nexmo' | 'aws-sns' | 'custom';
  apiKey?: string;
  apiSecret?: string;
  fromNumber?: string;
  customUrl?: string;
}

/**
 * Send SMS via Twilio
 */
async function sendViaTwilio(to: string, message: string, config: SMSConfig): Promise<void> {
  const url = `https://api.twilio.com/2010-04-01/Accounts/${config.apiKey}/Messages.json`;
  
  const auth = Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString('base64');
  
  await axios.post(url, {
    From: config.fromNumber,
    To: to,
    Body: message
  }, {
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });
}

/**
 * Send SMS via Nexmo (Vonage)
 */
async function sendViaNexmo(to: string, message: string, config: SMSConfig): Promise<void> {
  const url = 'https://rest.nexmo.com/sms/json';
  
  await axios.post(url, {
    from: config.fromNumber,
    to: to,
    text: message,
    api_key: config.apiKey,
    api_secret: config.apiSecret
  });
}

/**
 * Send SMS via AWS SNS
 */
async function sendViaAWSSNS(to: string, message: string, config: SMSConfig): Promise<void> {
  const AWS = require('aws-sdk');
  
  AWS.config.update({
    accessKeyId: config.apiKey,
    secretAccessKey: config.apiSecret,
    region: 'us-east-1'
  });

  const sns = new AWS.SNS();
  
  const params = {
    PhoneNumber: to,
    Message: message
  };

  await sns.publish(params).promise();
}

/**
 * Send SMS via custom API
 */
async function sendViaCustom(to: string, message: string, config: SMSConfig): Promise<void> {
  await axios.post(config.customUrl || '', {
    to,
    message,
    apiKey: config.apiKey
  });
}

/**
 * Send SMS
 */
export async function sendSMS(to: string, message: string): Promise<void> {
  const config: SMSConfig = {
    provider: (process.env.SMS_PROVIDER as any) || 'twilio',
    apiKey: process.env.TWILIO_API_KEY || process.env.SMS_API_KEY,
    apiSecret: process.env.TWILIO_API_SECRET || process.env.SMS_API_SECRET,
    fromNumber: process.env.TWILIO_PHONE_NUMBER || process.env.SMS_FROM_NUMBER,
    customUrl: process.env.SMS_CUSTOM_URL
  };

  switch (config.provider) {
    case 'twilio':
      await sendViaTwilio(to, message, config);
      break;
    case 'nexmo':
      await sendViaNexmo(to, message, config);
      break;
    case 'aws-sns':
      await sendViaAWSSNS(to, message, config);
      break;
    case 'custom':
      await sendViaCustom(to, message, config);
      break;
    default:
      throw new Error(`Unsupported SMS provider: ${config.provider}`);
  }
}

/**
 * Send verification code
 */
export async function sendVerificationCode(to: string, code: string): Promise<void> {
  const message = `Your EDUNET verification code is: ${code}\n\nThis code will expire in 5 minutes.\n\nIf you did not request this code, please ignore this message.`;
  await sendSMS(to, message);
}

/**
 * Send alert notification
 */
export async function sendAlert(to: string, alert: {
  type: 'security' | 'system' | 'user';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
}): Promise<void> {
  const message = `[EDUNET ${alert.type.toUpperCase()} - ${alert.severity.toUpperCase()}]\n\n${alert.message}\n\nTimestamp: ${new Date().toISOString()}`;
  await sendSMS(to, message);
}

/**
 * Validate phone number
 */
export function validatePhoneNumber(phoneNumber: string): boolean {
  // Basic validation - can be enhanced with libphonenumber-js
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  return phoneRegex.test(phoneNumber.replace(/[\s\-\(\)]/g, ''));
}

/**
 * Format phone number
 */
export function formatPhoneNumber(phoneNumber: string): string {
  // Remove all non-numeric characters
  const cleaned = phoneNumber.replace(/\D/g, '');
  
  // Add country code if missing
  if (cleaned.length === 10) {
    return `+1${cleaned}`;
  }
  
  // Already has country code
  if (cleaned.length === 11 && cleaned.startsWith('1')) {
    return `+${cleaned}`;
  }
  
  return phoneNumber;
}
