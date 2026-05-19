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

// Role-based access control middleware
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userRole = req.user.role ? req.user.role.toUpperCase() : 'STUDENT';
    
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ 
        message: 'Access denied. Insufficient permissions.',
        required: allowedRoles,
        userRole: userRole
      });
    }

    next();
  };
};

// Check if user is admin
const isAdmin = authorizeRoles('ADMIN');

// Check if user is teacher or admin
const isTeacherOrAdmin = authorizeRoles('TEACHER', 'ADMIN');

// Check if user is student, teacher, or admin
const isStudentOrTeacherOrAdmin = authorizeRoles('STUDENT', 'TEACHER', 'ADMIN');

module.exports = {
  authenticateToken,
  authorizeRoles,
  isAdmin,
  isTeacherOrAdmin,
  isStudentOrTeacherOrAdmin
};
