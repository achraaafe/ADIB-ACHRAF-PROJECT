const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateToken, isTeacherOrAdmin, isAdmin } = require('../middleware/rbac');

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
  console.log('=== GET /api/classes called ===');
  console.log('User:', req.user);

  try {
    const allClasses = db.classes.getAll();
    console.log('All classes:', allClasses.length);

    // Filter based on user role
    let filteredClasses;
    if (req.user.role.toLowerCase() === 'admin') {
      filteredClasses = allClasses;
      console.log('Admin: returning all classes');
    } else if (req.user.role.toLowerCase() === 'teacher') {
      // Teachers see classes where they are primary teacher OR enrolled
      const primaryClasses = allClasses.filter(c => c.teacher_id === req.user.id);
      console.log('Primary classes:', primaryClasses.length, primaryClasses.map(c => ({ id: c.id, name: c.name })));

      const enrollments = db.enrollments.filter(e => e.user_id == req.user.id);
      console.log('Enrollments:', enrollments.length, enrollments.map(e => ({ id: e.id, class_id: e.class_id })));

      const enrolledClassIds = enrollments.map(e => e.class_id);
      const enrolledClasses = allClasses.filter(c => enrolledClassIds.includes(c.id));
      console.log('Enrolled classes:', enrolledClasses.length, enrolledClasses.map(c => ({ id: c.id, name: c.name })));

      // Combine and remove duplicates
      const allTeacherClasses = [...primaryClasses];
      enrolledClasses.forEach(c => {
        if (!allTeacherClasses.find(pc => pc.id === c.id)) {
          allTeacherClasses.push(c);
        }
      });
      filteredClasses = allTeacherClasses;
      console.log('Total teacher classes:', filteredClasses.length, filteredClasses.map(c => ({ id: c.id, name: c.name })));
    } else {
      // Students can only see their enrolled classes
      const enrollments = db.enrollments.filter(e => e.user_id == req.user.id);
      const classIds = enrollments.map(e => e.class_id);
      filteredClasses = allClasses.filter(c => classIds.includes(c.id));
      console.log('Student: returning enrolled classes:', filteredClasses.length);
    }

    res.json(filteredClasses);
  } catch (err) {
    console.error('Error fetching classes:', err);
    return res.status(500).json({ message: 'Error fetching classes' });
  }
});

// Get my classes (for teachers: includes both primary classes and enrolled classes)
router.get('/my-classes', authenticateToken, (req, res) => {
  console.log('=== GET /api/classes/my-classes called ===');
  console.log('User:', req.user);

  try {
    const allClasses = db.classes.getAll();
    console.log('All classes:', allClasses.length);

    // Filter based on user role
    let filteredClasses;
    if (req.user.role.toLowerCase() === 'admin') {
      filteredClasses = allClasses;
      console.log('Admin: returning all classes');
    } else if (req.user.role.toLowerCase() === 'teacher') {
      // Teachers see classes where they are primary teacher OR enrolled
      const primaryClasses = allClasses.filter(c => c.teacher_id === req.user.id);
      console.log('Primary classes:', primaryClasses.length, primaryClasses.map(c => ({ id: c.id, name: c.name })));

      const enrollments = db.enrollments.filter(e => e.user_id == req.user.id);
      console.log('Enrollments:', enrollments.length, enrollments.map(e => ({ id: e.id, class_id: e.class_id })));

      const enrolledClassIds = enrollments.map(e => e.class_id);
      const enrolledClasses = allClasses.filter(c => enrolledClassIds.includes(c.id));
      console.log('Enrolled classes:', enrolledClasses.length, enrolledClasses.map(c => ({ id: c.id, name: c.name })));

      // Combine and remove duplicates
      const allTeacherClasses = [...primaryClasses];
      enrolledClasses.forEach(c => {
        if (!allTeacherClasses.find(pc => pc.id === c.id)) {
          allTeacherClasses.push(c);
        }
      });
      filteredClasses = allTeacherClasses;
      console.log('Total teacher classes:', filteredClasses.length, filteredClasses.map(c => ({ id: c.id, name: c.name })));
    } else {
      // Students can only see their enrolled classes
      const enrollments = db.enrollments.filter(e => e.user_id == req.user.id);
      const classIds = enrollments.map(e => e.class_id);
      filteredClasses = allClasses.filter(c => classIds.includes(c.id));
      console.log('Student: returning enrolled classes:', filteredClasses.length);
    }

    res.json(filteredClasses);
  } catch (err) {
    console.error('Error fetching my classes:', err);
    return res.status(500).json({ message: 'Error fetching my classes' });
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
    if (req.user.role.toLowerCase() === 'student') {
      const enrollment = db.enrollments.find(e => e.user_id === req.user.id && e.class_id === classData.id);
      if (!enrollment) {
        return res.status(403).json({ message: 'Access denied' });
      }
    } else if (req.user.role.toLowerCase() === 'teacher' && classData.teacher_id !== req.user.id) {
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
    if (req.user.role.toLowerCase() === 'teacher' && classData.teacher_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (grade !== undefined) updates.grade = grade;
    if (room !== undefined) updates.room = room;
    if (teacher_id !== undefined && req.user.role.toLowerCase() === 'admin') updates.teacher_id = teacher_id;
    if (policy_id !== undefined) updates.policy_id = policy_id;

    const updatedClass = db.classes.update(parseInt(req.params.id), updates);
    res.json(updatedClass);
  } catch (err) {
    return res.status(500).json({ message: 'Error updating class' });
  }
});

// Delete a class (ADMIN only)
router.delete('/:id', authenticateToken, isAdmin, (req, res) => {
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
