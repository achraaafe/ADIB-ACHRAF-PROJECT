import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect, lazy, Suspense } from 'react'
import { AnimatePresence } from 'framer-motion'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import { useAuthStore } from './store/auth.store'
import PageTransition from './components/animations/PageTransition'
import { PageSkeleton } from './components/ui/LoadingSkeleton'
import './styles/glassmorphism.css'
import './styles/responsive.css'

// Lazy load components for code splitting
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const UserDashboard = lazy(() => import('./pages/UserDashboard'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'))
const TimetableBuilder = lazy(() => import('./pages/TimetableBuilder'))
const PolicyAssignment = lazy(() => import('./pages/PolicyAssignment'))
const LiveMonitoring = lazy(() => import('./pages/LiveMonitoring'))
const Profile = lazy(() => import('./pages/Profile'))
const Statistics = lazy(() => import('./pages/Statistics'))
const BlockedPage = lazy(() => import('./pages/BlockedPage'))
const GlobalChat = lazy(() => import('./pages/GlobalChat'))
const TeachersChat = lazy(() => import('./pages/TeachersChat'))
const ClassChat = lazy(() => import('./pages/ClassChat'))
const RequestAccess = lazy(() => import('./pages/RequestAccess'))

const ProtectedRoute = ({ children, requireAdmin = false, requireTeacher = false }) => {
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  if (requireAdmin && !useAuthStore.getState().hasRole('ADMIN')) {
    return <Navigate to="/dashboard" replace />
  }

  if (requireTeacher && !useAuthStore.getState().hasAnyRole(['TEACHER', 'ADMIN'])) {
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
              <Suspense fallback={<PageSkeleton />}>
                <Login />
              </Suspense>
            </PageTransition>
          } />
          <Route path="/register" element={
            <PageTransition>
              <Suspense fallback={<PageSkeleton />}>
                <Register />
              </Suspense>
            </PageTransition>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <PageTransition>
                <Suspense fallback={<PageSkeleton />}>
                  <UserDashboard />
                </Suspense>
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/teacher" element={
            <ProtectedRoute requireTeacher>
              <PageTransition>
                <Suspense fallback={<PageSkeleton />}>
                  <TeacherDashboard />
                </Suspense>
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute requireAdmin>
              <PageTransition>
                <Suspense fallback={<PageSkeleton />}>
                  <AdminDashboard />
                </Suspense>
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/timetable/:classId" element={
            <ProtectedRoute requireTeacher>
              <PageTransition>
                <Suspense fallback={<PageSkeleton />}>
                  <TimetableBuilder />
                </Suspense>
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/policy/:classId" element={
            <ProtectedRoute requireTeacher>
              <PageTransition>
                <Suspense fallback={<PageSkeleton />}>
                  <PolicyAssignment />
                </Suspense>
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/monitoring" element={
            <ProtectedRoute requireTeacher>
              <PageTransition>
                <Suspense fallback={<PageSkeleton />}>
                  <LiveMonitoring />
                </Suspense>
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <PageTransition>
                <Suspense fallback={<PageSkeleton />}>
                  <Profile />
                </Suspense>
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/statistics" element={
            <ProtectedRoute requireAdmin>
              <Suspense fallback={<PageSkeleton />}>
                <Statistics />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="/chat/global" element={
            <ProtectedRoute>
              <PageTransition>
                <Suspense fallback={<PageSkeleton />}>
                  <GlobalChat />
                </Suspense>
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/chat/teachers" element={
            <ProtectedRoute requireTeacher>
              <PageTransition>
                <Suspense fallback={<PageSkeleton />}>
                  <TeachersChat />
                </Suspense>
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/chat/class/:classId" element={
            <ProtectedRoute>
              <PageTransition>
                <Suspense fallback={<PageSkeleton />}>
                  <ClassChat />
                </Suspense>
              </PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/blocked" element={
            <PageTransition>
              <Suspense fallback={<PageSkeleton />}>
                <BlockedPage />
              </Suspense>
            </PageTransition>
          } />
          <Route path="/request-access" element={
            <ProtectedRoute>
              <PageTransition>
                <Suspense fallback={<PageSkeleton />}>
                  <RequestAccess />
                </Suspense>
              </PageTransition>
            </ProtectedRoute>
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
