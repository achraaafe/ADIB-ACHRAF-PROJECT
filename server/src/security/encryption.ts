/**
 * Data Encryption Service
 * Encryption at rest and in transit
 */

import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;
const SALT_LENGTH = 64;
const TAG_LENGTH = 16;
const TAG_POSITION = SALT_LENGTH + IV_LENGTH;
const ENCRYPTED_POSITION = TAG_POSITION + TAG_LENGTH;

/**
 * Derive encryption key from password
 */
function deriveKey(password: string, salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(
    password,
    salt,
    100000, // iterations
    KEY_LENGTH,
    'sha512'
  );
}

/**
 * Encrypt data
 */
export function encrypt(data: string, password: string): string {
  try {
    const salt = crypto.randomBytes(SALT_LENGTH);
    const iv = crypto.randomBytes(IV_LENGTH);
    const key = deriveKey(password, salt);

    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const tag = cipher.getAuthTag();

    // Combine salt + iv + tag + encrypted
    const combined = Buffer.concat([
      salt,
      iv,
      tag,
      Buffer.from(encrypted, 'hex')
    ]);

    return combined.toString('base64');
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt data');
  }
}

/**
 * Decrypt data
 */
export function decrypt(encryptedData: string, password: string): string {
  try {
    const combined = Buffer.from(encryptedData, 'base64');

    const salt = combined.slice(0, SALT_LENGTH);
    const iv = combined.slice(SALT_LENGTH, TAG_POSITION);
    const tag = combined.slice(TAG_POSITION, ENCRYPTED_POSITION);
    const encrypted = combined.slice(ENCRYPTED_POSITION);

    const key = deriveKey(password, salt);

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);

    let decrypted = decipher.update(encrypted);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted.toString('utf8');
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Failed to decrypt data');
  }
}

/**
 * Encrypt object
 */
export function encryptObject(obj: any, password: string): string {
  const jsonString = JSON.stringify(obj);
  return encrypt(jsonString, password);
}

/**
 * Decrypt object
 */
export function decryptObject<T>(encryptedData: string, password: string): T {
  const jsonString = decrypt(encryptedData, password);
  return JSON.parse(jsonString) as T;
}

/**
 * Hash data (one-way)
 */
export function hash(data: string): string {
  return crypto
    .createHash('sha256')
    .update(data)
    .digest('hex');
}

/**
 * Hash with salt
 */
export function hashWithSalt(data: string, salt?: string): { hash: string; salt: string } {
  const usedSalt = salt || crypto.randomBytes(32).toString('hex');
  const hash = crypto
    .createHmac('sha256', usedSalt)
    .update(data)
    .digest('hex');
  
  return { hash, salt: usedSalt };
}

/**
 * Verify hash
 */
export function verifyHash(data: string, hash: string, salt: string): boolean {
  const computedHash = crypto
    .createHmac('sha256', salt)
    .update(data)
    .digest('hex');
  
  return computedHash === hash;
}

/**
 * Generate random token
 */
export function generateToken(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Generate secure password
 */
export function generateSecurePassword(length: number = 16): string {
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  const all = lowercase + uppercase + numbers + special;
  let password = '';

  // Ensure at least one character from each category
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += special[Math.floor(Math.random() * special.length)];

  // Fill the rest with random characters
  for (let i = password.length; i < length; i++) {
    password += all[Math.floor(Math.random() * all.length)];
  }

  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

/**
 * Encrypt API key
 */
export function encryptApiKey(apiKey: string): string {
  const encryptionKey = process.env.ENCRYPTION_KEY || 'default_encryption_key';
  return encrypt(apiKey, encryptionKey);
}

/**
 * Decrypt API key
 */
export function decryptApiKey(encryptedApiKey: string): string {
  const encryptionKey = process.env.ENCRYPTION_KEY || 'default_encryption_key';
  return decrypt(encryptedApiKey, encryptionKey);
}

/**
 * Encrypt sensitive field in database
 */
export function encryptField(value: string): string {
  const encryptionKey = process.env.ENCRYPTION_KEY || 'default_encryption_key';
  return encrypt(value, encryptionKey);
}

/**
 * Decrypt sensitive field from database
 */
export function decryptField(encryptedValue: string): string {
  const encryptionKey = process.env.ENCRYPTION_KEY || 'default_encryption_key';
  return decrypt(encryptedValue, encryptionKey);
}

/**
 * Generate HMAC signature
 */
export function generateHMAC(data: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('hex');
}

/**
 * Verify HMAC signature
 */
export function verifyHMAC(data: string, signature: string, secret: string): boolean {
  const computedSignature = generateHMAC(data, secret);
  return computedSignature === signature;
}

/**
 * Encrypt file content
 */
export function encryptFile(content: Buffer, password: string): Buffer {
  const salt = crypto.randomBytes(SALT_LENGTH);
  const iv = crypto.randomBytes(IV_LENGTH);
  const key = deriveKey(password, salt);

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  
  let encrypted = cipher.update(content);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  
  const tag = cipher.getAuthTag();

  // Combine salt + iv + tag + encrypted
  return Buffer.concat([salt, iv, tag, encrypted]);
}

/**
 * Decrypt file content
 */
export function decryptFile(encryptedContent: Buffer, password: string): Buffer {
  const salt = encryptedContent.slice(0, SALT_LENGTH);
  const iv = encryptedContent.slice(SALT_LENGTH, TAG_POSITION);
  const tag = encryptedContent.slice(TAG_POSITION, ENCRYPTED_POSITION);
  const encrypted = encryptedContent.slice(ENCRYPTED_POSITION);

  const key = deriveKey(password, salt);

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  let decrypted = decipher.update(encrypted);
  decrypted = Buffer.concat([decrypted, decipher.final()]);

  return decrypted;
}

/**
 * Mask sensitive data for logging
 */
export function maskSensitiveData(data: string, visibleChars: number = 4): string {
  if (!data || data.length <= visibleChars) {
    return data;
  }
  
  const visible = data.substring(0, visibleChars);
  const masked = '*'.repeat(data.length - visibleChars);
  
  return visible + masked;
}

/**
 * Validate password strength
 */
export function validatePasswordStrength(password: string): {
  valid: boolean;
  strength: 'weak' | 'medium' | 'strong';
  errors: string[];
} {
  const errors: string[] = [];
  let score = 0;

  // Length check
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters');
  } else if (password.length >= 12) {
    score += 2;
  } else {
    score += 1;
  }

  // Complexity checks
  if (/[a-z]/.test(password)) score += 1;
  else errors.push('Password must contain lowercase letters');

  if (/[A-Z]/.test(password)) score += 1;
  else errors.push('Password must contain uppercase letters');

  if (/[0-9]/.test(password)) score += 1;
  else errors.push('Password must contain numbers');

  if (/[^a-zA-Z0-9]/.test(password)) score += 1;
  else errors.push('Password must contain special characters');

  let strength: 'weak' | 'medium' | 'strong';
  if (score < 3) strength = 'weak';
  else if (score < 5) strength = 'medium';
  else strength = 'strong';

  return {
    valid: errors.length === 0,
    strength,
    errors
  };
}

/**
 * Generate key pair for asymmetric encryption
 */
export function generateKeyPair(): { publicKey: string; privateKey: string } {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: 'spki',
      format: 'pem'
    },
    privateKeyEncoding: {
      type: 'pkcs8',
      format: 'pem'
    }
  });

  return { publicKey, privateKey };
}

/**
 * Encrypt with public key
 */
export function encryptWithPublicKey(data: string, publicKey: string): string {
  const buffer = Buffer.from(data, 'utf8');
  const encrypted = crypto.publicEncrypt(
    {
      key: publicKey,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: 'sha256'
    },
    buffer
  );

  return encrypted.toString('base64');
}

/**
 * Decrypt with private key
 */
export function decryptWithPrivateKey(encryptedData: string, privateKey: string): string {
  const buffer = Buffer.from(encryptedData, 'base64');
  const decrypted = crypto.privateDecrypt(
    {
      key: privateKey,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: 'sha256'
    },
    buffer
  );

  return decrypted.toString('utf8');
}
