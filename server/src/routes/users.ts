/**
 * User Management Routes
 * Enterprise user management with RBAC
 */

import { Router } from 'express';
const router = Router();

// In-memory storage for development (in production, use database)
const users = [
  { id: 1, username: 'admin', password: 'admin123', role: 'ADMIN', email: 'admin@edunet.local', fullName: 'Administrator' },
  { id: 2, username: 'teacher', password: 'teacher123', role: 'TEACHER', email: 'teacher@edunet.local', fullName: 'Teacher' },
  { id: 3, username: 'student', password: 'student123', role: 'USER', email: 'student@edunet.local', fullName: 'Student' }
];
let userIdCounter = 4;

// Get all users
router.get('/', (req, res) => {
  try {
    res.status(200).json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create user
router.post('/', (req, res) => {
  try {
    const { username, password, email, role, fullName } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const existingUser = users.find(u => u.username === username);
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const newUser = {
      id: userIdCounter++,
      username,
      password,
      role: role || 'USER',
      email: email || `${username}@edunet.local`,
      fullName: fullName || username
    };

    users.push(newUser);
    res.status(201).json(newUser);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user by ID
router.get('/:id', (req, res) => {
  try {
    const user = users.find(u => u.id === parseInt(req.params.id));
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update user
router.put('/:id', (req, res) => {
  try {
    const user = users.find(u => u.id === parseInt(req.params.id));
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { email, role, fullName } = req.body;
    if (email) user.email = email;
    if (role) user.role = role;
    if (fullName) user.fullName = fullName;

    res.status(200).json(user);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete user
router.delete('/:id', (req, res) => {
  try {
    const index = users.findIndex(u => u.id === parseInt(req.params.id));
    if (index === -1) {
      return res.status(404).json({ message: 'User not found' });
    }

    users.splice(index, 1);
    res.status(200).json({ message: 'User deleted' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update user role
router.post('/:id/roles', (req, res) => {
  try {
    const user = users.find(u => u.id === parseInt(req.params.id));
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { role } = req.body;
    if (role) user.role = role;

    res.status(200).json(user);
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
