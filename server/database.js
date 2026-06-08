const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Database file paths
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const REQUESTS_FILE = path.join(DATA_DIR, 'requests.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const ACTIVITY_LOGS_FILE = path.join(DATA_DIR, 'activity_logs.json');
const CLASSES_FILE = path.join(DATA_DIR, 'classes.json');
const ENROLLMENTS_FILE = path.join(DATA_DIR, 'enrollments.json');
const TIMETABLES_FILE = path.join(DATA_DIR, 'timetables.json');
const POLICIES_FILE = path.join(DATA_DIR, 'policies.json');
const CHATS_FILE = path.join(DATA_DIR, 'chats.json');
const SYSTEM_LOGS_FILE = path.join(DATA_DIR, 'system_logs.json');

// Initialize database files if they don't exist
const initializeFile = (filePath, defaultData = []) => {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
  }
};

initializeFile(USERS_FILE);
initializeFile(REQUESTS_FILE);
initializeFile(SESSIONS_FILE);
initializeFile(ACTIVITY_LOGS_FILE);
initializeFile(CLASSES_FILE);
initializeFile(ENROLLMENTS_FILE);
initializeFile(TIMETABLES_FILE);
initializeFile(POLICIES_FILE);
initializeFile(CHATS_FILE);
initializeFile(SYSTEM_LOGS_FILE);

// Generic CRUD operations
const createTable = (filePath) => ({
  getAll: () => {
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    } catch (err) {
      return [];
    }
  },
  
  insert: (item) => {
    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      item.id = item.id || data.length + 1;
      item.created_at = item.created_at || new Date().toISOString();
      data.push(item);
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
      return item;
    } catch (err) {
      console.error('Error inserting:', err);
      return null;
    }
  },
  
  find: (predicate) => {
    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      return data.find(predicate);
    } catch (err) {
      return null;
    }
  },
  
  filter: (predicate) => {
    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      return data.filter(predicate);
    } catch (err) {
      return [];
    }
  },
  
  update: (id, updates) => {
    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      const index = data.findIndex(item => item.id === id);
      if (index !== -1) {
        data[index] = { ...data[index], ...updates, updated_at: new Date().toISOString() };
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        return data[index];
      }
      return null;
    } catch (err) {
      console.error('Error updating:', err);
      return null;
    }
  },
  
  delete: (id) => {
    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      const index = data.findIndex(item => item.id === id);
      if (index !== -1) {
        data.splice(index, 1);
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error deleting:', err);
      return false;
    }
  }
});

// Create tables
const users = createTable(USERS_FILE);
const requests = createTable(REQUESTS_FILE);
const sessions = createTable(SESSIONS_FILE);
const activityLogs = createTable(ACTIVITY_LOGS_FILE);
const classes = createTable(CLASSES_FILE);
const enrollments = createTable(ENROLLMENTS_FILE);
const timetables = createTable(TIMETABLES_FILE);
const policies = createTable(POLICIES_FILE);
const chats = createTable(CHATS_FILE);
const systemLogs = createTable(SYSTEM_LOGS_FILE);

// Initialize default admin user
const initializeAdmin = () => {
  const existingAdmin = users.find(u => u.username === 'admin');
  if (!existingAdmin) {
    const bcrypt = require('bcryptjs');
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    users.insert({
      username: 'admin',
      password: hashedPassword,
      role: 'ADMIN',
      email: 'admin@edunet.com',
      full_name: 'Administrator',
      created_at: new Date().toISOString()
    });
    console.log('Default admin user created');
  } else if (existingAdmin.role.toLowerCase() !== 'admin') {
    // Update existing admin user to have ADMIN role
    users.update(existingAdmin.id, { role: 'ADMIN' });
    console.log('Admin user role updated to ADMIN');
  }
};

initializeAdmin();

module.exports = {
  users,
  requests,
  sessions,
  activityLogs,
  classes,
  enrollments,
  timetables,
  policies,
  chats,
  systemLogs
};
