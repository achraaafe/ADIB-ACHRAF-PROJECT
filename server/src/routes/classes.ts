/**
 * Class Management Routes
 * Enterprise class management
 */

import { Router } from 'express';
const router = Router();

// In-memory storage for development (in production, use database)
let classes: any[] = [];
let enrollments: any[] = [];
let classIdCounter = 1;
let enrollmentIdCounter = 1;

// Get all classes
router.get('/', (req, res) => {
  try {
    res.status(200).json(classes);
  } catch (error) {
    console.error('Error fetching classes:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create class
router.post('/', (req, res) => {
  try {
    const { name, grade, room, policy_id } = req.body;

    if (!name || !grade) {
      return res.status(400).json({ message: 'Name and grade are required' });
    }

    const newClass = {
      id: classIdCounter++,
      name,
      grade,
      room: room || '',
      policy_id: policy_id || null,
      created_at: new Date().toISOString()
    };

    classes.push(newClass);
    res.status(201).json(newClass);
  } catch (error) {
    console.error('Error creating class:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get class by ID
router.get('/:id', (req, res) => {
  try {
    const classData = classes.find(c => c.id === parseInt(req.params.id));
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const classEnrollments = enrollments.filter(e => e.class_id === classData.id);
    res.status(200).json({ ...classData, enrollments: classEnrollments });
  } catch (error) {
    console.error('Error fetching class:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update class
router.put('/:id', (req, res) => {
  try {
    const classData = classes.find(c => c.id === parseInt(req.params.id));
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const { name, grade, room, policy_id } = req.body;
    if (name) classData.name = name;
    if (grade) classData.grade = grade;
    if (room !== undefined) classData.room = room;
    if (policy_id !== undefined) classData.policy_id = policy_id;

    res.status(200).json(classData);
  } catch (error) {
    console.error('Error updating class:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete class
router.delete('/:id', (req, res) => {
  try {
    const index = classes.findIndex(c => c.id === parseInt(req.params.id));
    if (index === -1) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Remove associated enrollments
    enrollments = enrollments.filter(e => e.class_id !== parseInt(req.params.id));
    classes.splice(index, 1);

    res.status(200).json({ message: 'Class deleted' });
  } catch (error) {
    console.error('Error deleting class:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Enroll user in class
router.post('/:id/enroll', (req, res) => {
  try {
    const classData = classes.find(c => c.id === parseInt(req.params.id));
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const { user_id } = req.body;
    if (!user_id) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    // Check if already enrolled
    const existingEnrollment = enrollments.find(e => e.class_id === classData.id && e.user_id === user_id);
    if (existingEnrollment) {
      return res.status(400).json({ message: 'User already enrolled in this class' });
    }

    const newEnrollment = {
      id: enrollmentIdCounter++,
      class_id: classData.id,
      user_id,
      enrolled_at: new Date().toISOString()
    };

    enrollments.push(newEnrollment);
    res.status(201).json(newEnrollment);
  } catch (error) {
    console.error('Error enrolling user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Unenroll user from class
router.delete('/:id/enroll/:userId', (req, res) => {
  try {
    const classData = classes.find(c => c.id === parseInt(req.params.id));
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const index = enrollments.findIndex(e => e.class_id === classData.id && e.user_id === parseInt(req.params.userId));
    if (index === -1) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    enrollments.splice(index, 1);
    res.status(200).json({ message: 'User unenrolled' });
  } catch (error) {
    console.error('Error unenrolling user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
