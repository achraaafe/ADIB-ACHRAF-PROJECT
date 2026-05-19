const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateToken, isTeacherOrAdmin } = require('../middleware/rbac');

// Create a new class (TEACHER or ADMIN only)
router.post('/', authenticateToken, isTeacherOrAdmin, (req, res) => {
  const { name, grade, room, teacher_id } = req.body;

  if (!name || !grade) {
    return res.status(400).json({ message: 'Name and grade are required' });
  }

  try {
    const newClass = db.classes.insert({
      name,
      grade,
      room: room || null,
      teacher_id: teacher_id || req.user.id,
      policy_id: null,
      created_at: new Date().toISOString()
    });

    res.status(201).json(newClass);
  } catch (err) {
    return res.status(500).json({ message: 'Error creating class' });
  }
});

// Get all classes
router.get('/', authenticateToken, (req, res) => {
  try {
    const allClasses = db.classes.getAll();
    
    // Filter based on user role
    let filteredClasses;
    if (req.user.role === 'ADMIN') {
      filteredClasses = allClasses;
    } else if (req.user.role === 'TEACHER') {
      filteredClasses = allClasses.filter(c => c.teacher_id === req.user.id);
    } else {
      // Students can only see their enrolled classes
      const enrollments = db.enrollments.filter(e => e.user_id === req.user.id);
      const classIds = enrollments.map(e => e.class_id);
      filteredClasses = allClasses.filter(c => classIds.includes(c.id));
    }

    res.json(filteredClasses);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching classes' });
  }
});

// Get a specific class
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const classData = db.classes.find(c => c.id === parseInt(req.params.id));
    
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check permissions
    if (req.user.role === 'STUDENT') {
      const enrollment = db.enrollments.find(e => e.user_id === req.user.id && e.class_id === classData.id);
      if (!enrollment) {
        return res.status(403).json({ message: 'Access denied' });
      }
    } else if (req.user.role === 'TEACHER' && classData.teacher_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(classData);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching class' });
  }
});

// Update a class (TEACHER or ADMIN only)
router.put('/:id', authenticateToken, isTeacherOrAdmin, (req, res) => {
  const { name, grade, room, teacher_id, policy_id } = req.body;

  try {
    const classData = db.classes.find(c => c.id === parseInt(req.params.id));
    
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check if teacher can modify
    if (req.user.role === 'TEACHER' && classData.teacher_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (grade !== undefined) updates.grade = grade;
    if (room !== undefined) updates.room = room;
    if (teacher_id !== undefined && req.user.role === 'ADMIN') updates.teacher_id = teacher_id;
    if (policy_id !== undefined) updates.policy_id = policy_id;

    const updatedClass = db.classes.update(parseInt(req.params.id), updates);
    res.json(updatedClass);
  } catch (err) {
    return res.status(500).json({ message: 'Error updating class' });
  }
});

// Delete a class (ADMIN only)
router.delete('/:id', authenticateToken, (req, res, next) => {
  const { isAdmin } = require('../middleware/rbac');
  isAdmin(req, res, next);
}, (req, res) => {
  try {
    const deleted = db.classes.delete(parseInt(req.params.id));
    
    if (!deleted) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Also delete associated enrollments
    const enrollments = db.enrollments.getAll();
    const classEnrollments = enrollments.filter(e => e.class_id === parseInt(req.params.id));
    classEnrollments.forEach(e => db.enrollments.delete(e.id));

    res.json({ message: 'Class deleted successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Error deleting class' });
  }
});

module.exports = router;
