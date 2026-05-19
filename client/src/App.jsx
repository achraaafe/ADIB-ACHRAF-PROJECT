import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import Login from './pages/Login'
import Register from './pages/Register'
import UserDashboard from './pages/UserDashboard'
import AdminDashboard from './pages/AdminDashboard'
import TeacherDashboard from './pages/TeacherDashboard'
import TimetableBuilder from './pages/TimetableBuilder'
import PolicyAssignment from './pages/PolicyAssignment'
import LiveMonitoring from './pages/LiveMonitoring'
import Profile from './pages/Profile'
import Statistics from './pages/Statistics'
import BlockedPage from './pages/BlockedPage'
import PageTransition from './components/animations/PageTransition'

const ProtectedRoute = ({ children, requireAdmin = false, requireTeacher = false }) => {
  const { user } = useAuth()
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  if (requireAdmin && user.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />
  }

  if (requireTeacher && user.role !== 'TEACHER' && user.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />
  }
  
  return children
}

function AppContent() {
  const { isDark } = useTheme()
  const location = useLocation()

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDark])

  return (
    <div className={`min-h-screen ${isDark ? 'dark' : ''}`}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/login" element={
            <PageTransition>
              <Login />
            </PageTransition>
          } />
          <Route path="/register" element={
            <PageTransition>
              <Register />
            </PageTransition>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <PageTransition>
                <UserDashboard />
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/teacher" element={
            <ProtectedRoute requireTeacher>
              <PageTransition>
                <TeacherDashboard />
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute requireAdmin>
              <PageTransition>
                <AdminDashboard />
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/timetable/:classId" element={
            <ProtectedRoute requireTeacher>
              <PageTransition>
                <TimetableBuilder />
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/policy/:classId" element={
            <ProtectedRoute requireTeacher>
              <PageTransition>
                <PolicyAssignment />
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/monitoring" element={
            <ProtectedRoute requireTeacher>
              <PageTransition>
                <LiveMonitoring />
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <PageTransition>
                <Profile />
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/statistics" element={
            <ProtectedRoute requireAdmin>
              <Statistics />
            </ProtectedRoute>
          } />
          <Route path="/blocked" element={
            <PageTransition>
              <BlockedPage />
            </PageTransition>
          } />
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </AnimatePresence>
    </div>
  )
}

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </Router>
  )
}

export default App
