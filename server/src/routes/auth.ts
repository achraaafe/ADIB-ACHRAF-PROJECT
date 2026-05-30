/**
 * Authentication Routes
 * Enterprise authentication with OAuth2 and MFA support
 */

import { Router } from 'express';
import jwt from 'jsonwebtoken';

const router = Router();

// Hardcoded users for development (in production, use database)
const users = [
  { id: 1, username: 'admin', password: 'admin123', role: 'ADMIN', email: 'admin@edunet.local', fullName: 'Administrator' },
  { id: 2, username: 'teacher', password: 'teacher123', role: 'TEACHER', email: 'teacher@edunet.local', fullName: 'Teacher' },
  { id: 3, username: 'student', password: 'student123', role: 'USER', email: 'student@edunet.local', fullName: 'Student' }
];

const JWT_SECRET = process.env.JWT_SECRET || 'edunet_enterprise_jwt_secret_key_32_chars_minimum';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

// Generate JWT token
function generateToken(user: any): string {
  return jwt.sign(
    { 
      id: user.id, 
      username: user.username, 
      role: user.role,
      email: user.email,
      fullName: user.fullName
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions
  );
}

// Login route
router.post('/login', (req, res) => {
  try {
    console.log('Login request body:', req.body);
    const { username, password } = req.body;

    if (!username || !password) {
      console.log('Missing username or password');
      return res.status(400).json({ message: 'Username and password are required' });
    }

    // Trim whitespace from username
    const trimmedUsername = username.trim();
    console.log('Trimmed username:', trimmedUsername);

    // Find user
    const user = users.find(u => u.username === trimmedUsername);
    console.log('Found user:', user ? user.username : 'none');
    
    if (!user) {
      console.log('User not found:', trimmedUsername);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password (in production, use bcrypt.compare)
    if (user.password !== password) {
      console.log('Password mismatch for user:', trimmedUsername);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log('Login successful for:', trimmedUsername);
    // Generate token
    const token = generateToken(user);

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        email: user.email,
        fullName: user.fullName
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Register route
router.post('/register', (req, res) => {
  try {
    const { username, password, email, fullName } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    // Check if user already exists
    const existingUser = users.find(u => u.username === username);
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // Create new user (in production, save to database)
    const newUser = {
      id: users.length + 1,
      username,
      password,
      role: 'USER',
      email: email || `${username}@edunet.local`,
      fullName: fullName || username
    };

    users.push(newUser);

    // Generate token
    const token = generateToken(newUser);

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        role: newUser.role,
        email: newUser.email,
        fullName: newUser.fullName
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Logout route
router.post('/logout', (req, res) => {
  res.status(200).json({ message: 'Logout successful' });
});

// Verify token route
router.get('/verify', (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any;
    res.status(200).json({
      valid: true,
      user: {
        id: decoded.id,
        username: decoded.username,
        role: decoded.role,
        email: decoded.email,
        fullName: decoded.fullName
      }
    });
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
});

// MFA routes (not implemented in development)
router.post('/mfa/setup', (req, res) => {
  res.status(501).json({ message: 'MFA not implemented in development mode' });
});

router.post('/mfa/verify', (req, res) => {
  res.status(501).json({ message: 'MFA not implemented in development mode' });
});

// OAuth routes (not implemented in development)
router.get('/google', (req, res) => {
  res.status(501).json({ message: 'Google OAuth not implemented in development mode' });
});

router.get('/google/callback', (req, res) => {
  res.status(501).json({ message: 'Google OAuth not implemented in development mode' });
});

router.get('/microsoft', (req, res) => {
  res.status(501).json({ message: 'Microsoft OAuth not implemented in development mode' });
});

router.get('/microsoft/callback', (req, res) => {
  res.status(501).json({ message: 'Microsoft OAuth not implemented in development mode' });
});

export default router;
