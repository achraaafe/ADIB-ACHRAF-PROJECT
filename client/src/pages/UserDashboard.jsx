import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import io from 'socket.io-client'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useNotification } from '../hooks/useNotification'
import { Lock, List, Link as LinkIcon, User, LogOut, Sun, Moon, Shield, Globe, Clock, CheckCircle, XCircle, AlertCircle, Send, X, ExternalLink } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import AnimatedBackground from '../components/animations/AnimatedBackground'

const socket = io('http://localhost:5000')

function UserDashboard() {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const blockedUrl = location.state?.blockedUrl || ''
  const { notification, showNotification, hideNotification } = useNotification()
  const [activeTab, setActiveTab] = useState('request')
  const [requests, setRequests] = useState([])
  const [sessions, setSessions] = useState([])
  const [commentDialog, setCommentDialog] = useState({ open: false, requestId: null, comment: '' })
  const [formData, setFormData] = useState({
    website_url: blockedUrl,
    reason: '',
    duration: 20
  })

  useEffect(() => {
    if (user) {
      socket.emit('join-user', user.id)
      fetchRequests()
      fetchActiveSessions()
    }

    socket.on('request-approved', (data) => {
      showNotification('success', `Access approved for ${data.website_url}!`)
      fetchRequests()
      fetchActiveSessions()
    })

    socket.on('request-rejected', (data) => {
      showNotification('error', `Access rejected for ${data.website_url}`)
      fetchRequests()
    })

    // Update sessions every second for countdown
    const interval = setInterval(() => {
      fetchActiveSessions()
    }, 1000)

    return () => {
      socket.off('request-approved')
      socket.off('request-rejected')
      clearInterval(interval)
    }
  }, [user])

  const fetchRequests = async () => {
    try {
      const response = await axios.get('/api/requests')
      setRequests(response.data)
    } catch (err) {
      console.error('Error fetching requests:', err)
    }
  }

  const fetchActiveSessions = async () => {
    try {
      const response = await axios.get('/api/requests/sessions')
      setSessions(response.data)
    } catch (err) {
      console.error('Error fetching sessions:', err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post('/api/requests', formData)
      setFormData({ website_url: '', reason: '', duration: 20 })
      showNotification('success', 'Access request submitted!')
      fetchRequests()
    } catch (err) {
      showNotification('error', err.response?.data?.message || 'Request failed')
    }
  }

  const handleComment = async (requestId) => {
    try {
      await axios.post(`/api/requests/${requestId}/comment`, { comment: commentDialog.comment })
      setCommentDialog({ open: false, requestId: null, comment: '' })
      fetchRequests()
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
    const now = new Date()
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
    <div className="min-h-screen bg-darker">
      <AnimatedBackground />
      
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass border-b border-white/10 relative z-10"
      >
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <motion.h1
            className="text-2xl font-bold gradient-text"
            whileHover={{ scale: 1.05 }}
          >
            EDUNET
          </motion.h1>
          <div className="flex items-center gap-4">
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-gray-300"
            >
              Welcome, {user?.username}
            </motion.span>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className="btn-secondary text-sm p-2"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </motion.button>
            {user?.role === 'admin' && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/admin')}
                className="btn-secondary text-sm"
                icon={Shield}
              >
                Admin Panel
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={logout}
              className="btn-secondary text-sm"
              icon={LogOut}
            >
              Logout
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className={`fixed top-20 right-6 z-40 px-6 py-4 rounded-lg pointer-events-none ${
              notification.type === 'success' ? 'bg-success/20 border border-success/50 text-success' : 'bg-danger/20 border border-danger/50 text-danger'
            }`}
          >
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8 relative z-10">
        {/* Tabs */}
        <motion.nav
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap gap-2 mb-8"
        >
          {[
            { id: 'request', icon: Lock, label: 'Request Access' },
            { id: 'requests', icon: List, label: 'My Requests' },
            { id: 'sessions', icon: LinkIcon, label: 'Active Sessions' },
            { id: 'profile', icon: User, label: 'Profile', action: () => navigate('/profile') },
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => tab.action ? tab.action() : setActiveTab(tab.id)}
              className={`sidebar-link ${activeTab === tab.id ? 'active' : ''}`}
            >
              <tab.icon className="w-5 h-5" />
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
              <Card className="max-w-2xl p-8">
                <motion.h2
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-2xl font-bold mb-6"
                >
                  Request Website Access
                </motion.h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <Input
                      label="Website URL"
                      icon={Globe}
                      type="url"
                      value={formData.website_url}
                      onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                      placeholder="https://example.com"
                      required
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <label className="block text-sm font-medium text-gray-300 mb-2">Reason for Access</label>
                    <textarea
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      className="input-field"
                      placeholder="Explain why you need access..."
                      rows="3"
                      required
                    />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <label className="block text-sm font-medium text-gray-300 mb-2">Duration</label>
                    <select
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                      className="input-field"
                    >
                      <option value="20">20 minutes</option>
                      <option value="30">30 minutes</option>
                      <option value="60">1 hour</option>
                      <option value="120">2 hours</option>
                    </select>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <Button type="submit" className="w-full" icon={Send}>
                      Submit Request
                    </Button>
                  </motion.div>
                </form>
              </Card>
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
              <Card className="p-8">
                <motion.h2
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-2xl font-bold mb-6"
                >
                  My Access Requests
                </motion.h2>
                {requests.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <List className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-400">No requests yet</p>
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
                            <h3 className="font-semibold text-lg text-primary">{request.website_url}</h3>
                            <p className="text-gray-400 text-sm mt-1">{request.reason}</p>
                            <p className="text-gray-500 text-xs mt-2">
                              {new Date(request.created_at).toLocaleString()}
                            </p>
                          </div>
                          <Badge variant={getStatusBadgeVariant(request.status)}>
                            {getStatusIcon(request.status)}
                            <span className="ml-1">{request.status.toUpperCase()}</span>
                          </Badge>
                        </div>
                        
                        {request.comments && request.comments.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-white/10">
                            <h4 className="text-sm font-semibold text-gray-400 mb-2">Comments</h4>
                            <div className="space-y-2">
                              {request.comments.map((comment, idx) => (
                                <div key={idx} className="glass rounded-lg p-2 text-sm">
                                  <span className="text-primary font-semibold">{comment.username}:</span>
                                  <span className="text-gray-300 ml-2">{comment.comment}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {request.status === 'PENDING' && (
                          <motion.button
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setCommentDialog({ open: true, requestId: request.id, comment: '' })}
                            className="mt-4 text-sm text-primary hover:text-primary/80"
                          >
                            Add Comment
                          </motion.button>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </Card>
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
              <Card className="p-8">
                <motion.h2
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-2xl font-bold mb-6"
                >
                  Active Sessions
                </motion.h2>
                {sessions.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <LinkIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-400">No active sessions</p>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    {sessions.map((session, index) => {
                      const timeRemaining = formatTimeRemaining(session.expires_at)
                      const isExpired = timeRemaining === 'Expired'
                      return (
                        <motion.div
                          key={session.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className={`glass rounded-xl p-4 border ${isExpired ? 'border-danger/30' : 'border-white/10'} card-hover`}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-semibold text-lg text-primary">{session.website_url}</h3>
                              <p className="text-gray-400 text-sm mt-1">
                                Expires: {new Date(session.expires_at).toLocaleString()}
                              </p>
                            </div>
                            <Badge variant={isExpired ? 'danger' : 'success'}>
                              {isExpired ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                              <span className="ml-1">{isExpired ? 'EXPIRED' : 'ACTIVE'}</span>
                            </Badge>
                          </div>
                          
                          <div className="mt-4 bg-darker/50 rounded-lg p-4">
                            <p className="text-gray-400 text-xs mb-2">Time Remaining</p>
                            <div className="text-3xl font-bold text-primary text-center">
                              {timeRemaining}
                            </div>
                            <div className="w-full bg-white/10 rounded-full h-2 mt-2">
                              <motion.div 
                                className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full"
                                animate={{
                                  width: isExpired ? '0%' : `${Math.max(0, Math.min(100, (new Date(session.expires_at) - new Date()) / (session.duration * 60 * 1000) * 100))}%`
                                }}
                                transition={{ duration: 1 }}
                              />
                            </div>
                          </div>
                          
                          {!isExpired && (
                            <motion.a
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              href={session.website_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-4 w-full flex items-center justify-center gap-2 text-primary hover:text-primary/80 bg-white/5 hover:bg-white/10 rounded-lg py-3 transition-all"
                            >
                              <ExternalLink className="w-4 h-4" />
                              <span>Open Website</span>
                            </motion.a>
                          )}
                        </motion.div>
                      )
                    })}
                  </div>
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Comment Dialog */}
        <Modal
          isOpen={commentDialog.open}
          onClose={() => setCommentDialog({ open: false, requestId: null, comment: '' })}
          title="Add Comment"
        >
          <textarea
            value={commentDialog.comment}
            onChange={(e) => setCommentDialog({ ...commentDialog, comment: e.target.value })}
            className="input-field mb-4"
            rows="3"
            placeholder="Enter your comment..."
          />
          <div className="flex gap-2">
            <Button
              onClick={() => handleComment(commentDialog.requestId)}
              icon={Send}
            >
              Submit
            </Button>
            <Button
              variant="secondary"
              onClick={() => setCommentDialog({ open: false, requestId: null, comment: '' })}
              icon={X}
            >
              Cancel
            </Button>
          </div>
        </Modal>
      </main>
    </div>
  )
}

export default UserDashboard
