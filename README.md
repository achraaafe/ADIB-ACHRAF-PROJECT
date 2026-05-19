# EDUNET - Network Access Control System

A full-stack web application for managing network access requests with real-time approval system.

## 🎯 Features

### User Features
- **Register & Login** - Secure authentication with JWT
- **Access Request Form** - Request access to blocked websites
- **Status Tracking** - View pending, approved, and rejected requests
- **Active Sessions** - Live countdown timer for approved access
- **Real-time Updates** - Instant notifications via Socket.io

### Admin Features
- **Admin Dashboard** - Professional sidebar navigation
- **Request Management** - View and approve/reject requests
- **Duration Control** - Assign custom access duration
- **Active Sessions Monitor** - Track all active user sessions
- **Request History** - Complete audit log

### Design
- **Modern SaaS UI** - Professional dark mode interface
- **Glassmorphism Effects** - Beautiful frosted glass components
- **Cybersecurity Theme** - Futuristic design with neon accents
- **Responsive Layout** - Works on all screen sizes
- **Smooth Animations** - Fluid transitions and interactions

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Install dependencies for all packages:**
```bash
npm run install-all
```

2. **Start the development servers:**
```bash
npm run dev
```

This will start both the backend (port 5000) and frontend (port 5173) simultaneously.

### Manual Installation (Alternative)

If the above doesn't work, install dependencies separately:

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..

# Install client dependencies
cd client
npm install
cd ..
```

Then start servers:

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run start
```

## � Default Credentials

- **Username**: `admin`
- **Password**: `admin123`

## 📧 Email Configuration

To enable email notifications for the admin when users submit access requests:

1. **Generate a Gmail App Password**:
   - Go to Google Account Settings → Security
   - Enable 2-Step Verification if not already enabled
   - Go to App Passwords
   - Generate a new app password for "Mail"
   - Copy the generated password

2. **Configure the `.env` file** in the `server` folder:
   ```env
   EMAIL_SERVICE=gmail
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password-here
   ADMIN_EMAIL=achraf103.casa@gmail.com
   ```

3. **Restart the server** to apply the changes

**Note**: For production, consider using a dedicated email service like SendGrid, Mailgun, or AWS SES for better deliverability and security.

You can create regular user accounts through the registration page.

## 📁 Project Structure

```
EDUNET/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── context/       # Auth context
│   │   ├── pages/         # Page components
│   │   ├── App.jsx        # Main app component
│   │   ├── main.jsx       # Entry point
│   │   └── index.css      # Tailwind styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── server/                # Node.js Backend
│   ├── routes/           # API routes
│   │   ├── auth.js       # Authentication
│   │   ├── requests.js   # Access requests
│   │   └── admin.js      # Admin endpoints
│   ├── index.js          # Server entry point
│   ├── database.js       # SQLite setup
│   ├── .env              # Environment variables
│   └── package.json
├── package.json          # Root package.json
└── README.md
```

## 🔧 Technology Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Client-side routing
- **TailwindCSS** - Styling with custom animations
- **Socket.io Client** - Real-time communication
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **JSON File Storage** - Database (no native dependencies)
- **JWT** - Authentication
- **Socket.io** - Real-time updates
- **Bcrypt** - Password hashing
- **Nodemailer** - Email notifications

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify JWT token

### User Requests
- `POST /api/requests` - Create access request
- `GET /api/requests/my` - Get user's requests
- `GET /api/requests/active` - Get active sessions

### Admin
- `GET /api/admin/requests` - Get pending requests
- `GET /api/admin/requests/all` - Get all requests
- `POST /api/admin/requests/:id/approve` - Approve request
- `POST /api/admin/requests/:id/reject` - Reject request
- `GET /api/admin/sessions` - Get active sessions

## 🎨 UI Components

### Custom Classes
- `.glass` - Glassmorphism background
- `.glass-card` - Glass card container
- `.btn-primary` - Primary gradient button
- `.btn-secondary` - Secondary glass button
- `.input-field` - Styled input field
- `.sidebar-link` - Sidebar navigation link

### Color Palette
- **Primary** - Neon green (#00ff88)
- **Secondary** - Cyan (#00d4ff)
- **Accent** - Magenta (#ff00ff)
- **Dark** - Deep black (#0a0a0f)
- **Darker** - Almost black (#050508)

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Role-based access control (user/admin)
- Protected API routes
- CORS configuration
- Environment variables for sensitive data

## 📱 Usage

### For Users
1. Register a new account or login
2. Navigate to "Request Access" tab
3. Enter website URL, reason, and duration
4. Submit request and wait for admin approval
5. Check "My Requests" for status updates
6. View "Active Sessions" for countdown timer

### For Admins
1. Login with admin credentials
2. Click "Admin Panel" button
3. View pending requests in sidebar
4. Approve or reject requests
5. Set custom duration for approved requests
6. Monitor active sessions in real-time

## 🔄 Real-time Features

- **Instant Notifications** - Users receive approval/rejection alerts
- **Live Updates** - Admin dashboard refreshes automatically
- **Countdown Timer** - Real-time session expiration countdown
- **Socket.io Integration** - WebSocket communication

## 🐛 Troubleshooting

### Port Already in Use
If port 5000 or 5173 is already in use, change the port in:
- Server: `server/.env` (PORT variable)
- Client: `client/vite.config.js` (server.port)

### Database Issues
The JSON database is auto-created on first run in `server/data/`. If you encounter issues:
1. Delete the `server/data/` folder
2. Restart the server

### Connection Issues
Ensure both frontend and backend are running:
- Backend: http://localhost:5000
- Frontend: http://localhost:5173

## 📝 License

This project is for educational purposes.

## 🤝 Contributing

This is a demonstration project. Feel free to fork and modify for your needs.
