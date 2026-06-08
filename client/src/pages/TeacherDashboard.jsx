import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'
import { useNotification } from '../hooks/useNotification'
import { Users, Clock, Shield, Globe, CheckCircle, XCircle, AlertCircle, LogOut, Sun, Moon, Calendar, Settings, MessageSquare, User } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import AnimatedBackground from '../components/animations/AnimatedBackground'
import { useAuthStore } from '../store/auth.store'
import { usePendingRequests, useApproveRequest, useRejectRequest } from '../hooks/useRequests'
import { useMyClasses } from '../hooks/useClasses'
import { useActivePolicy, useClassTimetables } from '../hooks/useTimetables'
import { websocketService } from '../services/websocket.service'
import { TableSkeleton } from '../components/ui/LoadingSkeleton'

function TeacherTimetableDisplay({ classId }) {
  const { data: classTimetables = [], isLoading: timetablesLoading } = useClassTimetables(classId)
  
  console.log('TeacherTimetableDisplay:', { classId, timetables: classTimetables.length, isLoading: timetablesLoading })
  
  if (!classId) return null
  
  if (timetablesLoading) {
    return <div style={{ marginTop: '12px', padding: '12px', background: '#0f0f11', borderRadius: '8px', border: '1px solid #32333a', color: '#9a9894' }}>Chargement...</div>
  }
  
  if (classTimetables.length === 0) {
    return <div style={{ marginTop: '12px', padding: '12px', background: '#0f0f11', borderRadius: '8px', border: '1px solid #32333a', color: '#9a9894' }}>Aucun emploi du temps défini</div>
  }
  
  return (
    <div style={{ marginTop: '12px', padding: '12px', background: '#0f0f11', borderRadius: '8px', border: '1px solid #32333a' }}>
      <div style={{ fontSize: '14px', fontWeight: 600, color: '#f0efed', marginBottom: '8px' }}>
        Emploi du temps:
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {classTimetables.map((timetable) => (
          <div key={timetable.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px', background: '#1d1e22', borderRadius: '6px' }}>
            <Badge variant="warning">{timetable.day_of_week}</Badge>
            <span style={{ color: '#f0efed', fontSize: '13px' }}>{timetable.start_time} - {timetable.end_time}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function TeacherDashboard() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const { notification, showNotification, hideNotification } = useNotification()
  const [activeTab, setActiveTab] = useState('classes')
  const [activePolicies, setActivePolicies] = useState({})
  const [selectedClass, setSelectedClass] = useState(null)
  const [overrideDialog, setOverrideDialog] = useState({ open: false, classId: null, policyId: null })
  const [timetableDialog, setTimetableDialog] = useState({ open: false })

  // Use React Query hooks for data fetching
  const { data: classes = [], isLoading: classesLoading, refetch: refetchClasses } = useMyClasses()
  const { data: requests = [], isLoading: requestsLoading, refetch: refetchRequests } = usePendingRequests()
  const approveRequest = useApproveRequest()
  const rejectRequest = useRejectRequest()

  useEffect(() => {
    if (user) {
      websocketService.connect()
      console.log('🔌 Connecting to WebSocket as teacher...')
      websocketService.emitUserJoin(user.id)
      // Emit teacher-join to join the teachers room
      websocketService.emit('teacher-join')
    }

    // Listen for request created events (teachers should see new requests)
    const handleRequestCreated = (data) => {
      console.log('📨 Request created event received:', data)
      showNotification('info', `New request from ${data.username || 'Unknown'}`)
      refetchRequests()
    }

    // Listen for policy changes
    const handlePolicyChanged = (data) => {
      console.log('🔄 Policy changed event received:', data)
      setActivePolicies(prev => ({
        ...prev,
        [data.class_id]: data.new_policy_id
      }))
      showNotification('info', `Policy changed for ${data.class_name}`)
    }

    // Listen for request approved events
    const handleRequestApproved = (data) => {
      console.log('✅ Request approved event received:', data)
      showNotification('success', 'Request approved successfully')
      refetchRequests()
    }

    // Listen for request rejected events
    const handleRequestRejected = (data) => {
      console.log('❌ Request rejected event received:', data)
      showNotification('error', 'Request rejected')
      refetchRequests()
    }

    // Listen for session expired events
    const handleSessionExpired = (data) => {
      console.log('⏰ Session expired event received:', data)
      showNotification('warning', 'Session has expired')
    }

    // Listen for generic notifications
    const handleNotification = (data) => {
      console.log('📢 Generic notification received:', data)
      showNotification(data.type || 'info', data.message || 'Notification')
    }

    // Register event listeners
    websocketService.onRequestCreated(handleRequestCreated)
    websocketService.onPolicyChanged(handlePolicyChanged)
    websocketService.onRequestApproved(handleRequestApproved)
    websocketService.onRequestRejected(handleRequestRejected)
    websocketService.onSessionExpired(handleSessionExpired)
    websocketService.on('notification', handleNotification)

    return () => {
      console.log('🧹 Cleaning up TeacherDashboard WebSocket listeners')
      websocketService.off('request-created')
      websocketService.off('policy-changed')
      websocketService.off('request-approved')
      websocketService.off('request-rejected')
      websocketService.off('session-expired')
      websocketService.off('notification')
    }
  }, [user, refetchRequests, showNotification])

  const handleApprove = async (requestId) => {
    try {
      await approveRequest.mutateAsync({ requestId, duration: 30 })
      showNotification('success', 'Request approved')
      refetchRequests()
    } catch (err) {
      showNotification('error', 'Failed to approve request')
    }
  }

  const handleReject = async (requestId) => {
    try {
      await rejectRequest.mutateAsync({ requestId, reason: 'Rejected by teacher' })
      showNotification('success', 'Request rejected')
      refetchRequests()
    } catch (err) {
      showNotification('error', 'Failed to reject request')
    }
  }

  const handlePolicyOverride = async (classId, policyId) => {
    try {
      await axios.put(`/api/classes/${classId}`, { policy_id: policyId })
      showNotification('success', 'Policy overridden')
      setOverrideDialog({ open: false, classId: null, policyId: null })
      fetchClasses()
    } catch (err) {
      showNotification('error', 'Failed to override policy')
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0e0f11', fontFamily: '"Outfit", sans-serif' }}>
      
      {/* Header */}
      <nav className="saas-nav">
        <a href="/teacher" className="saas-nav-left">
          <div className="saas-logo-square">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
          <span className="saas-logo-name">Edu<span style={{ color: '#f97316', fontWeight: 800 }}>Net</span> <span style={{ fontSize: '13px', fontWeight: 400, color: '#9a9894' }}>Enseignant</span></span>
        </a>
        <div className="saas-nav-right">
          <div className="saas-nav-badge">
            <div className="saas-dot"></div>
            Connexion sécurisée
          </div>
          <div className="saas-nav-version">v2.0</div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={logout}
            style={{
              padding: '8px 16px',
              background: '#1d1e22',
              color: '#9a9894',
              border: '1px solid #32333a',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 500,
              transition: 'all 0.18s'
            }}
          >
            Déconnexion
          </motion.button>
        </div>
      </nav>

      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            style={{
              position: 'fixed',
              top: '80px',
              right: '24px',
              zIndex: 40,
              padding: '15px 22px',
              borderRadius: '13px',
              pointerEvents: 'none',
              background: notification.type === 'success' ? 'rgba(74,222,128,0.10)' : 'rgba(239,68,68,0.10)',
              border: notification.type === 'success' ? '1px solid rgba(74,222,128,0.2)' : '1px solid rgba(239,68,68,0.2)',
              color: notification.type === 'success' ? '#4ade80' : '#ef4444',
              fontSize: '14px',
              fontWeight: 500,
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
            }}
          >
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="saas-content">
        <div className="saas-content-inner" style={{ gridTemplateColumns: '1fr', maxWidth: '900px' }}>
        {/* Tabs */}
        <motion.nav
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '32px' }}
        >
          {[
            { id: 'classes', icon: Users, label: 'Mes classes' },
            { id: 'requests', icon: Shield, label: 'Demandes d\'accès' },
            { id: 'profile', icon: User, label: 'Profil', action: () => navigate('/profile') },
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => tab.action ? tab.action() : setActiveTab(tab.id)}
              style={{
                padding: '10px 18px',
                background: activeTab === tab.id ? 'rgba(249,115,22,0.10)' : '#1d1e22',
                border: activeTab === tab.id ? '1px solid rgba(249,115,22,0.3)' : '1px solid #32333a',
                borderRadius: '8px',
                color: activeTab === tab.id ? '#f97316' : '#9a9894',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.18s'
              }}
            >
              <tab.icon style={{ width: '16px', height: '16px' }} />
              <span>{tab.label}</span>
            </motion.button>
          ))}
        </motion.nav>

        {/* Classes Tab */}
        <AnimatePresence mode="wait">
          {activeTab === 'classes' && (
            <motion.div
              key="classes"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
                <div className="saas-form-card-head">
                  <div className="saas-head-icon">
                    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </div>
                  <div>
                    <div className="saas-head-eyebrow">Classes</div>
                    <div className="saas-head-title">Mes classes</div>
                  </div>
                </div>

                <div className="saas-form-body">
                  {classesLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#9a9894' }}>
                      Chargement...
                    </div>
                  ) : classes.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#9a9894' }}>
                      <Users style={{ width: '64px', height: '64px', margin: '0 auto 16px', opacity: 0.5 }} />
                      <p>Aucune classe assignée</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {classes.map((classData, index) => (
                        <motion.div
                          key={classData.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          style={{
                            background: '#1d1e22',
                            border: '1px solid #32333a',
                            borderRadius: '11px',
                            padding: '16px'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                            <div>
                              <div style={{ fontSize: '16px', fontWeight: 600, color: '#f0efed', marginBottom: '4px' }}>
                                {classData.name}
                              </div>
                              <div style={{ fontSize: '12px', color: '#9a9894', marginBottom: '2px' }}>
                                Niveau: {classData.grade}
                              </div>
                              {classData.room && (
                                <div style={{ fontSize: '12px', color: '#9a9894' }}>
                                  Salle: {classData.room}
                                </div>
                              )}
                            </div>
                            <div style={{
                              padding: '6px 12px',
                              borderRadius: '100px',
                              fontSize: '11px',
                              fontWeight: 600,
                              background: 'rgba(74,222,128,0.20)',
                              color: '#4ade80'
                            }}>
                              ACTIF
                            </div>
                          </div>
                          
                          <div style={{
                            background: '#16171a',
                            borderRadius: '8px',
                            padding: '12px',
                            marginBottom: '12px'
                          }}>
                            <div style={{ fontSize: '11px', color: '#9a9894', marginBottom: '4px' }}>
                              Politique actuelle
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <Shield style={{ width: '16px', height: '16px', color: '#f97316' }} />
                              <span style={{ fontSize: '14px', fontWeight: 500, color: '#f0efed' }}>
                                {activePolicies[classData.id] ? 'Active' : 'Aucune politique'}
                              </span>
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              onClick={() => setSelectedClass(selectedClass?.id === classData.id ? null : classData)}
                              style={{
                                padding: '8px 12px',
                                background: selectedClass?.id === classData.id ? '#f97316' : '#1d1e22',
                                border: selectedClass?.id === classData.id ? '1px solid #f97316' : '1px solid #32333a',
                                borderRadius: '8px',
                                color: selectedClass?.id === classData.id ? '#fff' : '#9a9894',
                                fontSize: '12px',
                                fontWeight: 500,
                                cursor: 'pointer',
                                transition: 'all 0.18s',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                              }}
                            >
                              <Calendar style={{ width: '14px', height: '14px' }} />
                              Voir l'emploi du temps
                            </button>
                          </div>
                          <TeacherTimetableDisplay classId={selectedClass?.id === classData.id ? classData.id : null} />
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Requests Tab */}
        <AnimatePresence mode="wait">
          {activeTab === 'requests' && (
            <motion.div
              key="requests"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="p-8">
                <motion.h2
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-2xl font-bold mb-6"
                >
                  Access Requests
                </motion.h2>
                {requestsLoading ? (
                  <TableSkeleton rows={5} />
                ) : requests.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <Shield className="w-16 h-16 mx-auto text-slate-500 mb-4" />
                    <p className="text-slate-400">No pending requests</p>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    {requests.map((request, index) => (
                      <motion.div
                        key={request.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass rounded-xl p-4 border border-white/10 card-hover"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-lg text-indigo-500">{request.website_url}</h3>
                            <p className="text-slate-400 text-sm mt-1">{request.reason}</p>
                            <p className="text-slate-500 text-xs mt-2">
                              {new Date(request.created_at).toLocaleString()}
                            </p>
                          </div>
                          <Badge variant={request.status === 'approved' ? 'success' : request.status === 'rejected' ? 'danger' : 'warning'}>
                            {request.status.toUpperCase()}
                          </Badge>
                        </div>
                        
                        {request.status === 'pending' && (
                          <div className="flex gap-2 mt-4">
                            <Button
                              onClick={() => handleApprove(request.id)}
                              icon={CheckCircle}
                              className="flex-1"
                            >
                              Approve
                            </Button>
                            <Button
                              variant="danger"
                              onClick={() => handleReject(request.id)}
                              icon={XCircle}
                              className="flex-1"
                            >
                              Reject
                            </Button>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
          )}

        </AnimatePresence>

        {/* Policy Override Dialog */}
        <Modal
          isOpen={overrideDialog.open}
          onClose={() => setOverrideDialog({ open: false, classId: null, policyId: null })}
          title="Override Policy"
        >
          <div className="space-y-4">
            <p className="text-gray-400">
              Select a new policy to override the current active policy for this class.
            </p>
            <div className="space-y-2">
              <Button
                onClick={() => handlePolicyOverride(overrideDialog.classId, null)}
                variant="secondary"
                className="w-full"
              >
                Remove Policy (Full Access)
              </Button>
              <Button
                onClick={() => handlePolicyOverride(overrideDialog.classId, 1)}
                className="w-full"
              >
                Apply Strict Policy
              </Button>
              <Button
                onClick={() => handlePolicyOverride(overrideDialog.classId, 2)}
                variant="secondary"
                className="w-full"
              >
                Apply Educational Policy
              </Button>
            </div>
          </div>
        </Modal>
        </div>
      </main>
    </div>
  )
}

export default TeacherDashboard
