Build a full-stack web application called "EDUNET".

## 🎯 Project Idea
EDUNET is a network access control system. When a user tries to access a blocked website (like YouTube, Facebook, TikTok), they are redirected to EDUNET. The user must request access, and an admin approves or rejects the request.

---

## ⚙️ TECH STACK

Frontend:
- React (Vite)
- TailwindCSS
- Modern UI design (SaaS style)
- Responsive design

Backend:
- Node.js
- Express.js
- JWT authentication
- Socket.io for real-time updates
- SQLite or PostgreSQL database

---

## 👤 USER FEATURES

- Register and login system
- Blocked page (redirect simulation)
- Access request form:
  - website URL
  - reason for access
  - duration (20 min, 30 min, 1h, etc.)
- Status page (pending / approved / rejected)
- Active access page with countdown timer
- Auto expire access when time ends

---

## 🧑‍💼 ADMIN FEATURES

- Secure admin dashboard
- View all user requests
- Accept or reject requests
- Assign access duration
- View active users
- View history logs

---

## ⏱ REAL-TIME SYSTEM

- Use Socket.io for real-time updates
- When admin approves request, user gets instant access
- Live countdown timer updates

---

## 🎨 UI / DESIGN REQUIREMENTS

- Modern SaaS dashboard style
- Dark mode default
- Cybersecurity / futuristic design
- Glassmorphism effects
- Smooth animations
- Clean layout like professional admin panels
- Sidebar navigation for admin panel

---

## 📁 PROJECT STRUCTURE

Create two main folders:

/client (React frontend)
/server (Node.js backend)

---

## 🔐 SECURITY

- JWT authentication
- Role-based access (user/admin)
- Protected routes
- Secure API endpoints

---

## 🌐 SIMULATION LOGIC

Since this is a simulation project:
- Blocked websites redirect to EDUNET page
- No real proxy needed
- Focus on UI + system logic

---

## 🚀 START COMMAND

Make sure the project runs easily:

1. npm install
2. npm run dev

It should start both frontend and backend automatically.

---

## 🎯 FINAL GOAL

The project must look like a real professional SaaS product:
- clean code
- modern UI
- working full system
- production-level structure