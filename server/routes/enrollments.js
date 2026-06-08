const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateToken, isTeacherOrAdmin } = require('../middleware/rbac');

// Enroll a student or teacher in a class (TEACHER or ADMIN only)
router.post('/', authenticateToken, isTeacherOrAdmin, (req, res) => {
  console.log('=== POST /api/enrollments called ===');
  console.log('Request body:', req.body);
  console.log('User from token:', req.user);

  const { user_id, class_id } = req.body;

  if (!user_id || !class_id) {
    return res.status(400).json({ message: 'User ID and Class ID are required' });
  }

  try {
    // Check if class exists
    const classData = db.classes.find(c => c.id === class_id);
    if (!classData) {
      console.log('Class not found:', class_id);
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check if user exists
    const user = db.users.find(u => u.id === user_id);
    if (!user) {
      console.log('User not found:', user_id);
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('User to enroll:', { id: user.id, username: user.username, role: user.role });

    // Allow both students and teachers to be enrolled
    if (user.role.toLowerCase() !== 'student' && user.role.toLowerCase() !== 'teacher') {
      console.log('Invalid role for enrollment:', user.role);
      return res.status(400).json({ message: 'Only students and teachers can be enrolled' });
    }

    // Check if teacher can modify this class
    if (req.user.role.toLowerCase() === 'teacher' && classData.teacher_id !== req.user.id) {
      console.log('Access denied: teacher not primary teacher of class');
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if already enrolled
    const existingEnrollment = db.enrollments.find(e => e.user_id === user_id && e.class_id === class_id);
    if (existingEnrollment) {
      console.log('User already enrolled in this class');
      return res.status(400).json({ message: 'User already enrolled in this class' });
    }

    const enrollment = db.enrollments.insert({
      user_id,
      class_id,
      enrolled_at: new Date().toISOString()
    });

    console.log('Enrollment created successfully:', enrollment);
    res.status(201).json(enrollment);
  } catch (err) {
    console.error('Error enrolling user:', err);
    return res.status(500).json({ message: 'Error enrolling user' });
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

// Get my enrollments (for current user)
router.get('/my-enrollments', authenticateToken, (req, res) => {
  console.log('=== GET /api/enrollments/my-enrollments called ===');
  console.log('User:', req.user);

  try {
    const enrollments = db.enrollments.filter(e => e.user_id === req.user.id);
    console.log('User enrollments:', enrollments.length, enrollments);

    // Enrich with class data
    const enrichedEnrollments = enrollments.map(e => ({
      ...e,
      class: db.classes.find(c => c.id === e.class_id)
    }));

    console.log('Enriched enrollments:', enrichedEnrollments);
    res.json(enrichedEnrollments);
  } catch (err) {
    console.error('Error fetching my enrollments:', err);
    return res.status(500).json({ message: 'Error fetching my enrollments' });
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
