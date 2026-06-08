const express = require('express');
const router = express.Router();
const db = require('../database');
const jwt = require('jsonwebtoken');

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Register
router.post('/register', (req, res) => {
  const { username, password, email, full_name, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  try {
    // Check if user already exists
    const existingUser = db.users.find(u => u.username === username);
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // Hash password
    const bcrypt = require('bcryptjs');
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Validate role
    const validRoles = ['ADMIN', 'TEACHER', 'STUDENT'];
    const userRole = role && validRoles.includes(role.toUpperCase()) ? role.toUpperCase() : 'STUDENT';

    // Create user
    const user = db.users.insert({
      username,
      password: hashedPassword,
      email: email || null,
      full_name: full_name || username,
      role: userRole,
      created_at: new Date().toISOString()
    });

    res.status(201).json({ message: 'User registered successfully', user: { id: user.id, username: user.username, role: user.role } });
  } catch (err) {
    return res.status(500).json({ message: 'Error registering user' });
  }
});

// Login
router.post('/login', (req, res) => {
  console.log('=== POST /auth/login called ===');
  console.log('Username:', req.body.username);

  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  try {
    // Find user
    const user = db.users.find(u => u.username === username);
    if (!user) {
      console.log('User not found:', username);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log('Found user:', { id: user.id, username: user.username, role: user.role });

    // Verify password
    const bcrypt = require('bcryptjs');
    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      console.log('Invalid password for user:', username);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log('JWT token created with role:', user.role);
    console.log('Returning user:', { id: user.id, username: user.username, role: user.role });

    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (err) {
    console.error('Error logging in:', err);
    return res.status(500).json({ message: 'Error logging in' });
  }
});

// Verify token
router.get('/verify', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

// Get user profile
router.get('/profile', authenticateToken, (req, res) => {
  console.log('=== GET /auth/profile called ===');
  console.log('req.user.id:', req.user.id, 'type:', typeof req.user.id);
  
  try {
    const user = db.users.find(u => u.id == req.user.id);
    console.log('Found user:', user ? { id: user.id, username: user.username } : 'Not found');
    
    if (!user) {
      console.log('User not found in database');
      return res.status(404).json({ message: 'User not found' });
    }
    // Don't send password
    const { password, ...userWithoutPassword } = user;
    console.log('Returning user profile:', { id: userWithoutPassword.id, username: userWithoutPassword.username });
    res.json(userWithoutPassword);
  } catch (err) {
    console.error('Error fetching profile:', err);
    return res.status(500).json({ message: 'Error fetching profile' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, (req, res) => {
  console.log('=== PUT /auth/profile called ===');
  console.log('req.user.id:', req.user.id, 'type:', typeof req.user.id);
  console.log('Request body:', req.body);

  const { email, full_name } = req.body;

  try {
    const updates = {};
    if (email !== undefined) updates.email = email;
    if (full_name !== undefined) updates.full_name = full_name;

    const updatedUser = db.users.update(req.user.id, updates);
    console.log('Updated user:', updatedUser ? { id: updatedUser.id, username: updatedUser.username } : 'Not found');
    
    if (!updatedUser) {
      console.log('User not found in database');
      return res.status(404).json({ message: 'User not found' });
    }

    const { password, ...userWithoutPassword } = updatedUser;
    res.json(userWithoutPassword);
  } catch (err) {
    console.error('Error updating profile:', err);
    return res.status(500).json({ message: 'Error updating profile' });
  }
});

// Get all users
router.get('/users', authenticateToken, (req, res) => {
  try {
    const allUsers = db.users.getAll();
    // Don't send passwords and ensure consistent field names
    const usersWithoutPasswords = allUsers.map(user => {
      const { password, fullName, ...userWithoutPassword } = user;
      // Ensure full_name is used consistently
      return {
        ...userWithoutPassword,
        full_name: user.full_name || user.fullName || ''
      };
    });
    res.json(usersWithoutPasswords);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching users' });
  }
});

module.exports = router;
