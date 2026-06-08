import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'
import { useNotification } from '../hooks/useNotification'
import { Lock, List, Link as LinkIcon, User, LogOut, Sun, Moon, Shield, Globe, Clock, CheckCircle, XCircle, AlertCircle, Send, X, ExternalLink, MessageSquare, Calendar } from 'lucide-react'
import GlassButton from '../components/GlassButton'
import GlassCard from '../components/GlassCard'
import GlassInput from '../components/GlassInput'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import AnimatedBackground from '../components/animations/AnimatedBackground'
import { useAuthStore } from '../store/auth.store'
import { useMyRequests, useMyActiveSessions, useCreateRequest } from '../hooks/useRequests'
import { useMyClasses } from '../hooks/useClasses'
import { useClassTimetables } from '../hooks/useTimetables'
import { websocketService } from '../services/websocket.service'
import { TableSkeleton, ListSkeleton } from '../components/ui/LoadingSkeleton'

function ClassCard({ classItem, selectedClass, setSelectedClass }) {
  const { data: classTimetables = [], isLoading: timetablesLoading } = useClassTimetables(classItem.id)
  
  console.log('ClassCard:', { classId: classItem.id, className: classItem.name, timetables: classTimetables.length, isLoading: timetablesLoading })
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      style={{
        background: '#1d1e22',
        border: '1px solid #32333a',
        borderRadius: '11px',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '16px', fontWeight: 600, color: '#f0efed', marginBottom: '4px' }}>
            {classItem.name}
          </div>
          <div style={{ fontSize: '13px', color: '#9a9894', marginBottom: '2px' }}>
            Niveau: {classItem.grade}
          </div>
          {classItem.room && (
            <div style={{ fontSize: '13px', color: '#9a9894' }}>
              Salle: {classItem.room}
            </div>
          )}
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setSelectedClass(classItem)}
          style={{
            padding: '10px 16px',
            background: '#f97316',
            color: '#fff',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 500,
            cursor: 'pointer',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Clock style={{ width: '14px', height: '14px' }} />
          Voir emploi du temps
        </motion.button>
      </div>
      {selectedClass?.id === classItem.id && (
        <div style={{ marginTop: '12px', padding: '12px', background: '#0f0f11', borderRadius: '8px', border: '1px solid #32333a' }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#f0efed', marginBottom: '8px' }}>
            Emploi du temps:
          </div>
          {timetablesLoading ? (
            <div style={{ color: '#9a9894' }}>Chargement...</div>
          ) : classTimetables.length === 0 ? (
            <div style={{ color: '#9a9894' }}>Aucun emploi du temps défini</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {classTimetables.map((timetable) => (
                <div key={timetable.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px', background: '#1d1e22', borderRadius: '6px' }}>
                  <Badge variant="warning">{timetable.day_of_week}</Badge>
                  <span style={{ color: '#f0efed', fontSize: '13px' }}>{timetable.start_time} - {timetable.end_time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </motion.div>
  )
}

function UserDashboard() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const blockedUrl = location.state?.blockedUrl || ''
  const { notification, showNotification, hideNotification } = useNotification()
  const [activeTab, setActiveTab] = useState('request')
  const [commentDialog, setCommentDialog] = useState({ open: false, requestId: null, comment: '' })
  const [selectedClass, setSelectedClass] = useState(null)
  const [timetableDialog, setTimetableDialog] = useState({ open: false })
  const [currentTime, setCurrentTime] = useState(new Date())
  const [formData, setFormData] = useState({
    website_url: blockedUrl,
    reason: '',
    duration: 20
  })

  // Update current time every second for live countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  // Use React Query hooks for data fetching
  const { data: requests = [], isLoading: requestsLoading, refetch: refetchRequests } = useMyRequests()
  const { data: sessions = [], isLoading: sessionsLoading, refetch: refetchSessions } = useMyActiveSessions()
  const { data: classes = [], isLoading: classesLoading, refetch: refetchClasses } = useMyClasses()
  const createRequest = useCreateRequest()

  // Track notified sessions to avoid duplicate notifications
  const [notifiedSessions, setNotifiedSessions] = useState(new Set())

  // Check for sessions about to expire (5 minutes or less)
  useEffect(() => {
    if (!sessions || sessions.length === 0) return

    const now = new Date()
    const fiveMinutesInMs = 5 * 60 * 1000

    sessions.forEach(session => {
      const expiresAt = new Date(session.expires_at)
      const timeRemaining = expiresAt - now

      // Check if session has 5 minutes or less remaining and hasn't been notified yet
      if (timeRemaining <= fiveMinutesInMs && timeRemaining > 0 && !notifiedSessions.has(session.id)) {
        // Play notification sound using Web Audio API (longer sound)
        try {
          const audioContext = new (window.AudioContext || window.webkitAudioContext)()
          const oscillator = audioContext.createOscillator()
          const gainNode = audioContext.createGain()

          oscillator.connect(gainNode)
          gainNode.connect(audioContext.destination)

          oscillator.frequency.value = 800
          oscillator.type = 'sine'

          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 2)

          oscillator.start(audioContext.currentTime)
          oscillator.stop(audioContext.currentTime + 2)
        } catch (err) {
          console.error('Error playing notification sound:', err)
        }

        // Show notification
        showNotification('warning', `Votre session pour ${session.website_url} expire dans 5 minutes!`)

        // Mark this session as notified
        setNotifiedSessions(prev => new Set([...prev, session.id]))
      }
    })
  }, [sessions, notifiedSessions, showNotification])

  useEffect(() => {
    if (user) {
      websocketService.connect()
      console.log('🔌 Connecting to WebSocket as user...')
      websocketService.emitUserJoin(user.id)
    }

    // Listen for request approved events
    const handleRequestApproved = (data) => {
      console.log('✅ Request approved event received:', data)
      showNotification('success', `Access approved for ${data.website_url || 'requested site'}!`)
      refetchRequests()
      refetchSessions()
    }

    // Listen for request rejected events
    const handleRequestRejected = (data) => {
      console.log('❌ Request rejected event received:', data)
      showNotification('error', `Access rejected for ${data.website_url || 'requested site'}`)
      refetchRequests()
    }

    // Listen for session expired events
    const handleSessionExpired = (data) => {
      console.log('⏰ Session expired event received:', data)
      showNotification('warning', 'Your session has expired')
      refetchSessions()
    }

    // Listen for generic notifications
    const handleNotification = (data) => {
      console.log('📢 Generic notification received:', data)
      showNotification(data.type || 'info', data.message || 'Notification')
    }

    // Register event listeners
    websocketService.onRequestApproved(handleRequestApproved)
    websocketService.onRequestRejected(handleRequestRejected)
    websocketService.onSessionExpired(handleSessionExpired)
    websocketService.on('notification', handleNotification)

    // Update sessions every second for countdown
    const interval = setInterval(() => {
      refetchSessions()
    }, 1000)

    return () => {
      console.log('🧹 Cleaning up WebSocket listeners')
      websocketService.off('request-approved')
      websocketService.off('request-rejected')
      websocketService.off('session-expired')
      websocketService.off('notification')
      clearInterval(interval)
    }
  }, [user, refetchRequests, refetchSessions, showNotification])

  const handleSubmit = async (e) => {
    e.preventDefault()
    console.log('📨 Submitting request:', formData)
    console.log('📨 Duration:', formData.duration)
    try {
      await createRequest.mutateAsync(formData)
      console.log('✅ Request submitted successfully')
      setFormData({ website_url: '', reason: '', duration: 20 })
      showNotification('success', 'Access request submitted!')
      refetchRequests()
    } catch (err) {
      console.error('❌ Request failed:', err)
      showNotification('error', err.response?.data?.message || 'Request failed')
    }
  }

  const handleComment = async (requestId) => {
    try {
      await axios.post(`/api/requests/${requestId}/comment`, { comment: commentDialog.comment })
      setCommentDialog({ open: false, requestId: null, comment: '' })
      refetchRequests()
      showNotification('success', 'Comment added')
    } catch (err) {
      showNotification('error', 'Error adding comment')
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'text-green-400'
      case 'rejected': return 'text-red-400'
      default: return 'text-yellow-400'
    }
  }

  const formatTimeRemaining = (expiresAt) => {
    const now = currentTime
    const expires = new Date(expiresAt)
    const diff = expires - now
    if (diff <= 0) return 'Expired'
    const minutes = Math.floor(diff / 60000)
    const seconds = Math.floor((diff % 60000) / 1000)
    return `${minutes}m ${seconds}s`
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-5 h-5" />
      case 'rejected': return <XCircle className="w-5 h-5" />
      default: return <AlertCircle className="w-5 h-5" />
    }
  }

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'approved': return 'success'
      case 'rejected': return 'danger'
      default: return 'warning'
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0e0f11', fontFamily: '"Outfit", sans-serif' }}>
      {/* Header */}
      <nav className="saas-nav">
        <a href="/dashboard" className="saas-nav-left">
          <div className="saas-logo-square">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
          <span className="saas-logo-name">Edu<span style={{ color: '#f97316', fontWeight: 800 }}>Net</span></span>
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
            { id: 'request', icon: Lock, label: 'Demander l\'accès' },
            { id: 'requests', icon: List, label: 'Mes demandes' },
            { id: 'sessions', icon: LinkIcon, label: 'Sessions actives' },
            { id: 'classes', icon: Calendar, label: 'Mes classes' },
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

        {/* Request Form */}
        <AnimatePresence mode="wait">
          {activeTab === 'request' && (
            <motion.div
              key="request"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
                <div className="saas-form-card-head">
                  <div className="saas-head-icon">
                    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                  </div>
                  <div>
                    <div className="saas-head-eyebrow">Demande d'accès</div>
                    <div className="saas-head-title">Demander l'accès à un site web</div>
                  </div>
                </div>

                <div className="saas-form-body">
                  <form onSubmit={handleSubmit}>
                    <div className="saas-fld">
                      <label>
                        URL du site web
                        <span className="saas-required">*</span>
                      </label>
                      <input
                        type="text"
                        className="saas-input"
                        value={formData.website_url}
                        onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                        placeholder="https://example.com"
                        required
                      />
                    </div>

                    <div className="saas-fld">
                      <label>
                        Raison
                        <span className="saas-required">*</span>
                      </label>
                      <textarea
                        className="saas-textarea"
                        value={formData.reason}
                        onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                        placeholder="Expliquez pourquoi vous avez besoin d'accéder à ce site..."
                        required
                      />
                    </div>

                    <div className="saas-fld">
                      <label>
                        Durée (minutes)
                        <span className="saas-required">*</span>
                      </label>
                      <input
                        type="number"
                        className="saas-input"
                        value={formData.duration}
                        onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 1 })}
                        min="1"
                        max="120"
                        required
                        placeholder="Ex: 5"
                      />
                      <div style={{ fontSize: '11px', color: '#55534f', marginTop: '4px' }}>
                        Choisissez la durée d'accès souhaitée (1-120 minutes)
                      </div>
                    </div>

                    <div className="saas-btn-row">
                      <button
                        type="submit"
                        className="saas-btn-primary"
                        disabled={createRequest.isPending}
                      >
                        {createRequest.isPending ? 'Envoi en cours...' : 'Envoyer la demande'}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={{ width: '17px', height: '17px' }}>
                          <line x1="22" y1="2" x2="11" y2="13" />
                          <polygon points="22 2 15 22 11 13 2 9 22 2" />
                        </svg>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* My Requests */}
        <AnimatePresence mode="wait">
          {activeTab === 'requests' && (
            <motion.div
              key="requests"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
                <div className="saas-form-card-head">
                  <div className="saas-head-icon">
                    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                  </div>
                  <div>
                    <div className="saas-head-eyebrow">Historique</div>
                    <div className="saas-head-title">Mes demandes d'accès</div>
                  </div>
                </div>

                <div className="saas-form-body">
                  {requestsLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#9a9894' }}>
                      Chargement...
                    </div>
                  ) : requests.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#9a9894' }}>
                      <List style={{ width: '64px', height: '64px', margin: '0 auto 16px', opacity: 0.5 }} />
                      <p>Aucune demande pour le moment</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {requests.map((request) => (
                        <motion.div
                          key={request.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          style={{
                            background: '#1d1e22',
                            border: '1px solid #32333a',
                            borderRadius: '11px',
                            padding: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px'
                          }}
                        >
                          <div style={{
                            padding: '10px',
                            borderRadius: '8px',
                            background: request.status === 'approved' ? 'rgba(74,222,128,0.10)' : 
                                       request.status === 'rejected' ? 'rgba(239,68,68,0.10)' : 'rgba(250,204,21,0.10)',
                            color: request.status === 'approved' ? '#4ade80' : 
                                   request.status === 'rejected' ? '#ef4444' : '#facc15'
                          }}>
                            {getStatusIcon(request.status)}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '14px', fontWeight: 500, color: '#f0efed', marginBottom: '4px' }}>
                              {request.website_url}
                            </div>
                            <div style={{ fontSize: '12px', color: '#9a9894' }}>
                              {new Date(request.created_at).toLocaleDateString('fr-FR')}
                            </div>
                          </div>
                          <Badge variant={getStatusBadgeVariant(request.status)}>
                            {request.status}
                          </Badge>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* My Classes */}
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
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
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
                      <Calendar style={{ width: '64px', height: '64px', margin: '0 auto 16px', opacity: 0.5 }} />
                      <p>Aucune classe assignée</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {classes.map((classItem, index) => (
                        <motion.div key={classItem.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }}>
                          <ClassCard classItem={classItem} selectedClass={selectedClass} setSelectedClass={setSelectedClass} />
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Sessions */}
        <AnimatePresence mode="wait">
          {activeTab === 'sessions' && (
            <motion.div
              key="sessions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
                <div className="saas-form-card-head">
                  <div className="saas-head-icon">
                    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                  </div>
                  <div>
                    <div className="saas-head-eyebrow">Sessions</div>
                    <div className="saas-head-title">Sessions actives</div>
                  </div>
                </div>

                <div className="saas-form-body">
                  {sessionsLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#9a9894' }}>
                      Chargement...
                    </div>
                  ) : sessions.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#9a9894' }}>
                      <LinkIcon style={{ width: '64px', height: '64px', margin: '0 auto 16px', opacity: 0.5 }} />
                      <p>Aucune session active</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {sessions.map((session, index) => {
                        const timeRemaining = formatTimeRemaining(session.expires_at)
                        const isExpired = timeRemaining === 'Expired'
                        return (
                          <motion.div
                            key={session.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            style={{
                              background: isExpired ? 'rgba(239,68,68,0.10)' : 'rgba(74,222,128,0.10)',
                              border: isExpired ? '1px solid rgba(239,68,68,0.2)' : '1px solid rgba(74,222,128,0.2)',
                              borderRadius: '11px',
                              padding: '16px'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                              <div style={{ fontSize: '14px', fontWeight: 500, color: '#f0efed' }}>
                                {session.website_url}
                              </div>
                              <div style={{
                                padding: '6px 12px',
                                borderRadius: '100px',
                                fontSize: '12px',
                                fontWeight: 500,
                                background: isExpired ? 'rgba(239,68,68,0.20)' : 'rgba(74,222,128,0.20)',
                                color: isExpired ? '#ef4444' : '#4ade80'
                              }}>
                                {timeRemaining}
                              </div>
                            </div>
                            <div style={{ fontSize: '12px', color: '#9a9894' }}>
                              Expirera à: {new Date(session.expires_at).toLocaleString('fr-FR')}
                            </div>
                            {!isExpired && (
                              <motion.a
                                href={session.website_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '8px',
                                  marginTop: '12px',
                                  padding: '10px',
                                  background: '#f97316',
                                  color: '#fff',
                                  borderRadius: '8px',
                                  fontSize: '13px',
                                  fontWeight: 500,
                                  textDecoration: 'none',
                                  cursor: 'pointer'
                                }}
                              >
                                <ExternalLink style={{ width: '14px', height: '14px' }} />
                                Ouvrir le site
                              </motion.a>
                            )}
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messaging Tab */}
      <AnimatePresence mode="wait">
      </AnimatePresence>

        {/* Comment Dialog */}
        <Modal
          isOpen={commentDialog.open}
          onClose={() => setCommentDialog({ open: false, requestId: null, comment: '' })}
          title="Ajouter un commentaire"
        >
          <textarea
            value={commentDialog.comment}
            onChange={(e) => setCommentDialog({ ...commentDialog, comment: e.target.value })}
            className="saas-textarea"
            rows="3"
            placeholder="Entrez votre commentaire..."
          />
          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            <button
              onClick={() => handleComment(commentDialog.requestId)}
              className="saas-btn-primary"
              style={{ flex: 1 }}
            >
              Envoyer
            </button>
            <button
              onClick={() => setCommentDialog({ open: false, requestId: null, comment: '' })}
              className="saas-btn-secondary"
            >
              Annuler
            </button>
          </div>
        </Modal>
        </div>
      </main>
    </div>
  )
}

export default UserDashboard
