const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateToken, isTeacherOrAdmin } = require('../middleware/rbac');

// Create a new timetable entry (TEACHER or ADMIN only)
router.post('/', authenticateToken, isTeacherOrAdmin, (req, res) => {
  console.log('=== POST /api/timetables called ===');
  console.log('Request body:', req.body);
  console.log('User from token:', req.user);

  const { class_id, day_of_week, start_time, end_time, policy_id, subject } = req.body;

  if (!class_id || !day_of_week || !start_time || !end_time) {
    console.log('Missing required fields');
    return res.status(400).json({ message: 'Class ID, day of week, start time, and end time are required' });
  }

  const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  if (!validDays.includes(day_of_week)) {
    console.log('Invalid day of week:', day_of_week);
    return res.status(400).json({ message: 'Invalid day of week' });
  }

  try {
    // Check if class exists
    const classData = db.classes.find(c => c.id === class_id);
    if (!classData) {
      console.log('Class not found:', class_id);
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check if teacher can modify this class
    if (req.user.role.toLowerCase() === 'teacher' && classData.teacher_id !== req.user.id) {
      console.log('Access denied: teacher not primary teacher of class');
      return res.status(403).json({ message: 'Access denied' });
    }

    const timetable = db.timetables.insert({
      class_id,
      day_of_week,
      start_time,
      end_time,
      policy_id: policy_id || null,
      subject: subject || '',
      created_at: new Date().toISOString()
    });

    console.log('Timetable created successfully:', timetable);
    res.status(201).json(timetable);
  } catch (err) {
    console.error('Error creating timetable entry:', err);
    return res.status(500).json({ message: 'Error creating timetable entry' });
  }
});

// Get all timetables
router.get('/', authenticateToken, (req, res) => {
  try {
    let timetables;

    if (req.user.role.toLowerCase() === 'admin') {
      timetables = db.timetables.getAll();
    } else if (req.user.role.toLowerCase() === 'teacher') {
      // Get timetables for teacher's classes
      const teacherClasses = db.classes.filter(c => c.teacher_id === req.user.id);
      const classIds = teacherClasses.map(c => c.id);
      timetables = db.timetables.filter(t => classIds.includes(t.class_id));
    } else {
      // Students can only see timetables for their enrolled classes
      const enrollments = db.enrollments.filter(e => e.user_id === req.user.id);
      const classIds = enrollments.map(e => e.class_id);
      timetables = db.timetables.filter(t => classIds.includes(t.class_id));
    }

    // Enrich with class and policy data
    const enrichedTimetables = timetables.map(t => ({
      ...t,
      class: db.classes.find(c => c.id === t.class_id),
      policy: t.policy_id ? db.policies.find(p => p.id === t.policy_id) : null
    }));

    res.json(enrichedTimetables);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching timetables' });
  }
});

// Get timetable for a specific class
router.get('/class/:classId', authenticateToken, (req, res) => {
  try {
    const classId = parseInt(req.params.classId);
    
    // Check if class exists
    const classData = db.classes.find(c => c.id === classId);
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check permissions
    if (req.user.role.toLowerCase() === 'teacher') {
      // Teachers can see timetables if they are primary teacher OR enrolled in the class
      const isPrimaryTeacher = classData.teacher_id == req.user.id;
      const enrollment = db.enrollments.find(e => e.user_id == req.user.id && e.class_id == classId);
      
      if (!isPrimaryTeacher && !enrollment) {
        console.log('Teacher access denied: not primary teacher and not enrolled');
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    if (req.user.role.toLowerCase() === 'student') {
      const enrollment = db.enrollments.find(e => e.user_id == req.user.id && e.class_id == classId);
      if (!enrollment) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const timetables = db.timetables.filter(t => t.class_id === classId);
    
    // Enrich with policy data
    const enrichedTimetables = timetables.map(t => ({
      ...t,
      policy: t.policy_id ? db.policies.find(p => p.id === t.policy_id) : null
    }));

    res.json(enrichedTimetables);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching timetable' });
  }
});

// Get active policy for a class based on current time
router.get('/active/:classId', authenticateToken, (req, res) => {
  try {
    const classId = parseInt(req.params.classId);
    
    // Check if class exists
    const classData = db.classes.find(c => c.id === classId);
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Get current day and time
    const now = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDay = days[now.getDay()];
    const currentTime = now.toTimeString().slice(0, 5); // HH:MM format

    // Find matching timetable entry
    const timetables = db.timetables.filter(t => 
      t.class_id === classId && 
      t.day_of_week === currentDay &&
      t.start_time <= currentTime &&
      t.end_time > currentTime
    );

    if (timetables.length > 0) {
      const activeTimetable = timetables[0];
      const policy = activeTimetable.policy_id ? db.policies.find(p => p.id === activeTimetable.policy_id) : null;
      
      res.json({
        active: true,
        timetable: activeTimetable,
        policy: policy
      });
    } else {
      // Check if class has a default policy
      const defaultPolicy = classData.policy_id ? db.policies.find(p => p.id === classData.policy_id) : null;
      
      res.json({
        active: false,
        policy: defaultPolicy
      });
    }
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching active policy' });
  }
});

// Update a timetable entry (TEACHER or ADMIN only)
router.put('/:id', authenticateToken, isTeacherOrAdmin, (req, res) => {
  const { day_of_week, start_time, end_time, policy_id, subject } = req.body;

  try {
    const timetable = db.timetables.find(t => t.id === parseInt(req.params.id));
    
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable entry not found' });
    }

    // Check if teacher can modify this timetable
    if (req.user.role.toLowerCase() === 'teacher') {
      const classData = db.classes.find(c => c.id === timetable.class_id);
      if (classData.teacher_id !== req.user.id) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const updates = {};
    if (day_of_week !== undefined) {
      const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      if (!validDays.includes(day_of_week)) {
        return res.status(400).json({ message: 'Invalid day of week' });
      }
      updates.day_of_week = day_of_week;
    }
    if (start_time !== undefined) updates.start_time = start_time;
    if (end_time !== undefined) updates.end_time = end_time;
    if (policy_id !== undefined) updates.policy_id = policy_id;
    if (subject !== undefined) updates.subject = subject;

    const updatedTimetable = db.timetables.update(parseInt(req.params.id), updates);
    res.json(updatedTimetable);
  } catch (err) {
    return res.status(500).json({ message: 'Error updating timetable' });
  }
});

// Delete a timetable entry (TEACHER or ADMIN only)
router.delete('/:id', authenticateToken, isTeacherOrAdmin, (req, res) => {
  try {
    const timetable = db.timetables.find(t => t.id === parseInt(req.params.id));
    
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable entry not found' });
    }

    // Check if teacher can modify this timetable
    if (req.user.role.toLowerCase() === 'teacher') {
      const classData = db.classes.find(c => c.id === timetable.class_id);
      if (classData.teacher_id !== req.user.id) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const deleted = db.timetables.delete(parseInt(req.params.id));
    
    if (!deleted) {
      return res.status(404).json({ message: 'Timetable entry not found' });
    }

    res.json({ message: 'Timetable entry deleted successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Error deleting timetable' });
  }
});

module.exports = router;
