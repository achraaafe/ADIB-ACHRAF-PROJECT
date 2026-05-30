const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateToken, isTeacherOrAdmin } = require('../middleware/rbac');

// Enroll a student in a class (TEACHER or ADMIN only)
router.post('/', authenticateToken, isTeacherOrAdmin, (req, res) => {
  const { user_id, class_id } = req.body;

  if (!user_id || !class_id) {
    return res.status(400).json({ message: 'User ID and Class ID are required' });
  }

  try {
    // Check if class exists
    const classData = db.classes.find(c => c.id === class_id);
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check if user exists and is a student
    const user = db.users.find(u => u.id === user_id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role.toLowerCase() !== 'student') {
      return res.status(400).json({ message: 'Only students can be enrolled' });
    }

    // Check if teacher can modify this class
    if (req.user.role.toLowerCase() === 'teacher' && classData.teacher_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if already enrolled
    const existingEnrollment = db.enrollments.find(e => e.user_id === user_id && e.class_id === class_id);
    if (existingEnrollment) {
      return res.status(400).json({ message: 'Student already enrolled in this class' });
    }

    const enrollment = db.enrollments.insert({
      user_id,
      class_id,
      enrolled_at: new Date().toISOString()
    });

    res.status(201).json(enrollment);
  } catch (err) {
    return res.status(500).json({ message: 'Error enrolling student' });
  }
});

// Get all enrollments
router.get('/', authenticateToken, (req, res) => {
  try {
    let enrollments;

    if (req.user.role.toLowerCase() === 'admin') {
      enrollments = db.enrollments.getAll();
    } else if (req.user.role.toLowerCase() === 'teacher') {
      // Get enrollments for teacher's classes
      const teacherClasses = db.classes.filter(c => c.teacher_id === req.user.id);
      const classIds = teacherClasses.map(c => c.id);
      enrollments = db.enrollments.filter(e => classIds.includes(e.class_id));
    } else {
      // Students can only see their own enrollments
      enrollments = db.enrollments.filter(e => e.user_id === req.user.id);
    }

    // Enrich with user and class data
    const enrichedEnrollments = enrollments.map(e => ({
      ...e,
      user: db.users.find(u => u.id === e.user_id),
      class: db.classes.find(c => c.id === e.class_id)
    }));

    res.json(enrichedEnrollments);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching enrollments' });
  }
});

// Get enrollments for a specific class
router.get('/class/:classId', authenticateToken, isTeacherOrAdmin, (req, res) => {
  try {
    const classId = parseInt(req.params.classId);
    
    // Check if class exists
    const classData = db.classes.find(c => c.id === classId);
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check if teacher can access this class
    if (req.user.role.toLowerCase() === 'teacher' && classData.teacher_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const enrollments = db.enrollments.filter(e => e.class_id === classId);
    
    // Enrich with user data
    const enrichedEnrollments = enrollments.map(e => ({
      ...e,
      user: db.users.find(u => u.id === e.user_id)
    }));

    res.json(enrichedEnrollments);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching enrollments' });
  }
});

// Remove a student from a class (TEACHER or ADMIN only)
router.delete('/:id', authenticateToken, isTeacherOrAdmin, (req, res) => {
  try {
    const enrollment = db.enrollments.find(e => e.id === parseInt(req.params.id));
    
    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    // Check if teacher can modify this enrollment
    if (req.user.role.toLowerCase() === 'teacher') {
      const classData = db.classes.find(c => c.id === enrollment.class_id);
      if (classData.teacher_id !== req.user.id) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const deleted = db.enrollments.delete(parseInt(req.params.id));
    
    if (!deleted) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    res.json({ message: 'Student removed from class successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Error removing student' });
  }
});

module.exports = router;
