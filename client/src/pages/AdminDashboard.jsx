import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import io from 'socket.io-client'
import Statistics from './Statistics'
import { 
  LayoutList, 
  History, 
  Link as LinkIcon, 
  BarChart3, 
  FileText, 
  User, 
  LogOut, 
  Sun, 
  Moon, 
  Shield, 
  Globe, 
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  Trash2,
  Check,
  X,
  Users,
  Plus,
  Calendar,
  Settings
} from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import AnimatedBackground from '../components/animations/AnimatedBackground'
import TabTransitions from '../components/animations/TabTransitions'
import { useNotification } from '../hooks/useNotification'
import Input from '../components/ui/Input'

const socket = io('http://localhost:5000')

function AdminDashboard() {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const { notification, showNotification, hideNotification } = useNotification()
  const [activeTab, setActiveTab] = useState('pending')
  const [pendingRequests, setPendingRequests] = useState([])
  const [allRequests, setAllRequests] = useState([])
  const [activeSessions, setActiveSessions] = useState([])
  const [activityLogs, setActivityLogs] = useState([])
  const [selectedRequests, setSelectedRequests] = useState([])
  const [classes, setClasses] = useState([])
  const [policies, setPolicies] = useState([])
  const [createClassDialog, setCreateClassDialog] = useState({ open: false, name: '', grade: '', room: '' })
  const [createPolicyDialog, setCreatePolicyDialog] = useState({ open: false, name: '', mode: 'whitelist' })

  useEffect(() => {
    socket.emit('join-admin')
    fetchPendingRequests()
    fetchAllRequests()
    fetchActiveSessions()
    fetchActivityLogs()
    fetchClasses()
    fetchPolicies()

    socket.on('new-request', (data) => {
      showNotification('info', `New request from ${data.username}`)
      fetchPendingRequests()
    })

    socket.on('request-updated', () => {
      fetchPendingRequests()
      fetchAllRequests()
    })

    return () => {
      socket.off('new-request')
      socket.off('request-updated')
    }
  }, [])

  const fetchPendingRequests = async () => {
    try {
      const response = await axios.get('/api/admin/requests')
      setPendingRequests(response.data)
    } catch (err) {
      console.error('Error fetching pending requests:', err)
    }
  }

  const fetchAllRequests = async () => {
    try {
      const response = await axios.get('/api/admin/requests/all')
      setAllRequests(response.data)
    } catch (err) {
      console.error('Error fetching all requests:', err)
    }
  }

  const fetchActiveSessions = async () => {
    try {
      const response = await axios.get('/api/admin/sessions')
      setActiveSessions(response.data)
    } catch (err) {
      console.error('Error fetching sessions:', err)
    }
  }

  const fetchActivityLogs = async () => {
    try {
      const response = await axios.get('/api/admin/activity-logs')
      setActivityLogs(response.data)
    } catch (err) {
      console.error('Error fetching activity logs:', err)
    }
  }

  const fetchClasses = async () => {
    try {
      const response = await axios.get('/api/classes')
      setClasses(response.data)
    } catch (err) {
      console.error('Error fetching classes:', err)
    }
  }

  const fetchPolicies = async () => {
    try {
      const response = await axios.get('/api/policies')
      setPolicies(response.data)
    } catch (err) {
      console.error('Error fetching policies:', err)
    }
  }

  const handleApprove = async (requestId, duration) => {
    try {
      await axios.post(`/api/admin/requests/${requestId}/approve`, { duration })
      showNotification('success', 'Request approved')
      fetchPendingRequests()
      fetchAllRequests()
      fetchActiveSessions()
    } catch (err) {
      showNotification('error', 'Failed to approve request')
    }
  }

  const handleReject = async (requestId) => {
    try {
      await axios.post(`/api/admin/requests/${requestId}/reject`)
      showNotification('success', 'Request rejected')
      fetchPendingRequests()
      fetchAllRequests()
    } catch (err) {
      showNotification('error', 'Failed to reject request')
    }
  }

  const handleBulkApprove = async () => {
    if (selectedRequests.length === 0) return
    try {
      await Promise.all(
        selectedRequests.map(id => axios.post(`/api/admin/requests/${id}/approve`, { duration: 30 }))
      )
      showNotification('success', `${selectedRequests.length} requests approved`)
      setSelectedRequests([])
      fetchPendingRequests()
      fetchAllRequests()
      fetchActiveSessions()
    } catch (err) {
      showNotification('error', 'Failed to approve requests')
    }
  }

  const handleBulkReject = async () => {
    if (selectedRequests.length === 0) return
    try {
      await Promise.all(
        selectedRequests.map(id => axios.post(`/api/admin/requests/${id}/reject`))
      )
      showNotification('success', `${selectedRequests.length} requests rejected`)
      setSelectedRequests([])
      fetchPendingRequests()
      fetchAllRequests()
    } catch (err) {
      showNotification('error', 'Failed to reject requests')
    }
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

  const exportRequests = async () => {
    try {
      const response = await axios.get('/api/admin/export/requests', {
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'requests.csv')
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      console.error('Error exporting requests:', err)
    }
  }

  const exportSessions = async () => {
    try {
      const response = await axios.get('/api/admin/export/sessions', {
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'sessions.csv')
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      console.error('Error exporting sessions:', err)
    }
  }

  return (
    <div className="min-h-screen bg-darker flex">
      <AnimatedBackground />
      
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-64 glass border-r border-white/10 p-6 relative z-10"
      >
        <div className="mb-8">
          <motion.h1
            className="text-2xl font-bold gradient-text"
            whileHover={{ scale: 1.05 }}
          >
            EDUNET
          </motion.h1>
          <p className="text-gray-400 text-sm">Admin Panel</p>
        </div>

        <nav className="space-y-2">
          {[
            { id: 'pending', icon: LayoutList, label: 'Pending Requests', count: pendingRequests.length },
            { id: 'history', icon: History, label: 'Request History' },
            { id: 'sessions', icon: LinkIcon, label: 'Active Sessions' },
            { id: 'statistics', icon: BarChart3, label: 'Statistics' },
            { id: 'logs', icon: FileText, label: 'Activity Logs' },
            { id: 'classes', icon: Users, label: 'Classes Management' },
            { id: 'policies', icon: Shield, label: 'Policies' },
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab(tab.id)}
              className={`sidebar-link w-full ${activeTab === tab.id ? 'active' : ''}`}
            >
              <tab.icon className="w-5 h-5" />
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <Badge variant="primary" className="ml-auto">
                  {tab.count}
                </Badge>
              )}
            </motion.button>
          ))}
        </nav>

        <div className="absolute bottom-6 left-6 right-6 space-y-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/dashboard')}
            className="sidebar-link w-full"
          >
            <User className="w-5 h-5" />
            <span>User View</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={logout}
            className="sidebar-link w-full text-danger"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </motion.button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 p-8 relative z-10">
        {/* Header */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h2 className="text-3xl font-bold">Admin Dashboard</h2>
            <p className="text-gray-400">Manage access requests and sessions</p>
          </div>
          <div className="text-right flex items-center gap-4">
            <div>
              <p className="text-gray-300">Welcome, {user?.username}</p>
              <p className="text-primary text-sm">Administrator</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className="btn-secondary text-sm p-2"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </motion.button>
          </div>
        </motion.header>

        {/* Notification */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-lg ${
                notification.type === 'success' ? 'bg-success/20 border border-success/50 text-success' :
                notification.type === 'error' ? 'bg-danger/20 border border-danger/50 text-danger' :
                'bg-info/20 border border-info/50 text-info'
              }`}
            >
              {notification.message}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'pending' && (
            <motion.div
              key="pending"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <motion.h3
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-2xl font-bold"
                  >
                    Pending Requests
                  </motion.h3>
                  {selectedRequests.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex gap-2"
                    >
                      <Button
                        variant="success"
                        onClick={handleBulkApprove}
                        icon={Check}
                      >
                        Approve All ({selectedRequests.length})
                      </Button>
                      <Button
                        variant="danger"
                        onClick={handleBulkReject}
                        icon={X}
                      >
                        Reject All ({selectedRequests.length})
                      </Button>
                    </motion.div>
                  )}
                </div>
                {pendingRequests.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <LayoutList className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-400">No pending requests</p>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    {pendingRequests.map((request, index) => (
                      <motion.div
                        key={request.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass rounded-xl p-4 border border-white/10 card-hover"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex items-start gap-3">
                            <input
                              type="checkbox"
                              checked={selectedRequests.includes(request.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedRequests([...selectedRequests, request.id])
                                } else {
                                  setSelectedRequests(selectedRequests.filter(id => id !== request.id))
                                }
                              }}
                              className="mt-1"
                            />
                            <div>
                              <h3 className="font-semibold text-lg text-primary">{request.website_url}</h3>
                              <p className="text-gray-400 text-sm mt-1">User: {request.username}</p>
                              <p className="text-gray-400 text-sm">{request.reason}</p>
                              <p className="text-gray-500 text-xs mt-2">
                                Duration: {request.duration} min | {new Date(request.created_at).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="success"
                              onClick={() => handleApprove(request.id, request.duration)}
                              icon={Check}
                            >
                              Approve
                            </Button>
                            <Button
                              variant="danger"
                              onClick={() => handleReject(request.id)}
                              icon={X}
                            >
                              Reject
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
          )}

          {/* Request History */}
          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <motion.h3
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-2xl font-bold"
                  >
                    Request History
                  </motion.h3>
                  <Button
                    variant="secondary"
                    onClick={exportRequests}
                    icon={Download}
                  >
                    Export CSV
                  </Button>
                </div>
                {allRequests.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <History className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-400">No requests yet</p>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    {allRequests.map((request, index) => (
                      <motion.div
                        key={request.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="glass rounded-xl p-4"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold">{request.website_url}</h4>
                            <p className="text-gray-400 text-sm">User: {request.username}</p>
                            <p className="text-gray-500 text-xs mt-1">
                              {new Date(request.created_at).toLocaleString()}
                            </p>
                          </div>
                          <Badge variant={getStatusBadgeVariant(request.status)}>
                            {getStatusIcon(request.status)}
                            <span className="ml-1">{request.status.toUpperCase()}</span>
                          </Badge>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
          )}

          {/* Active Sessions */}
          {activeTab === 'sessions' && (
            <motion.div
              key="sessions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <motion.h3
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-2xl font-bold"
                    >
                      Active Sessions
                    </motion.h3>
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-primary text-sm font-semibold"
                    >
                      {activeSessions.length} Active
                    </motion.span>
                  </div>
                  <Button
                    variant="secondary"
                    onClick={exportSessions}
                    icon={Download}
                  >
                    Export CSV
                  </Button>
                </div>
                {activeSessions.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <LinkIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-400 text-lg">No active sessions</p>
                    <p className="text-gray-500 text-sm mt-2">Approved requests will appear here</p>
                  </motion.div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {activeSessions.map((session, index) => (
                      <motion.div
                        key={session.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass rounded-xl p-5 border border-primary/30 hover:border-primary/60 transition-all duration-300 card-hover"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h4 className="font-semibold text-lg text-primary truncate">{session.website_url}</h4>
                            <p className="text-gray-400 text-sm mt-1">User: {session.username}</p>
                            <p className="text-gray-400 text-xs mt-1">
                              Started: {new Date(session.created_at).toLocaleTimeString()}
                            </p>
                          </div>
                          <div className="bg-primary/20 rounded-lg p-2">
                            <Globe className="w-6 h-6 text-primary" />
                          </div>
                        </div>
                        
                        <div className="bg-darker/50 rounded-lg p-4 mb-4">
                          <p className="text-gray-400 text-xs mb-2">Time Remaining</p>
                          <div className="text-3xl font-bold text-primary text-center">
                            {formatTimeRemaining(session.expires_at)}
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-2 mt-2">
                            <motion.div 
                              className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full"
                              animate={{
                                width: `${Math.max(0, Math.min(100, (new Date(session.expires_at) - new Date()) / (30 * 60 * 1000) * 100))}%`
                              }}
                              transition={{ duration: 1 }}
                            />
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button
                            onClick={() => window.location.href = `/api/requests/redirect/${session.id}`}
                            className="flex-1"
                            icon={Globe}
                          >
                            Open
                          </Button>
                          <Button
                            variant="danger"
                            onClick={() => {
                              if (confirm('Terminate this session?')) {
                                // Add terminate functionality if needed
                              }
                            }}
                            icon={Trash2}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
          )}

          {/* Statistics */}
          {activeTab === 'statistics' && (
            <motion.div
              key="statistics"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Statistics />
            </motion.div>
          )}

          {/* Activity Logs */}
          {activeTab === 'logs' && (
            <motion.div
              key="logs"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="p-8">
                <motion.h3
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-2xl font-bold mb-6"
                >
                  Activity Logs
                </motion.h3>
                {activityLogs.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-400">No activity logs yet</p>
                  </motion.div>
                ) : (
                  <div className="space-y-3">
                    {activityLogs.map((log, index) => (
                      <motion.div
                        key={log.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="glass rounded-lg p-3 border border-white/10"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-primary font-semibold">{log.username}</span>
                            <span className="text-gray-400 text-sm ml-2">
                              {log.action.replace(/_/g, ' ').toUpperCase()}
                            </span>
                            <p className="text-gray-500 text-xs mt-1">
                              {new Date(log.created_at).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
          )}

          {/* Classes Management Tab */}
          {activeTab === 'classes' && (
              <motion.div
                key="classes"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="p-8">
                  <div className="flex justify-between items-center mb-6">
                    <motion.h3
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-2xl font-bold"
                    >
                      Classes Management
                    </motion.h3>
                    <Button
                      onClick={() => setCreateClassDialog({ ...createClassDialog, open: true })}
                      icon={Plus}
                    >
                      Create Class
                    </Button>
                  </div>
                  {classes.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-12"
                    >
                      <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-400">No classes created yet</p>
                    </motion.div>
                  ) : (
                    <div className="grid gap-4">
                      {classes.map((classData, index) => (
                        <motion.div
                          key={classData.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="glass rounded-xl p-4 border border-white/10 card-hover"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-bold text-lg text-primary">{classData.name}</h4>
                              <p className="text-gray-400 text-sm">Grade: {classData.grade}</p>
                              {classData.room && (
                                <p className="text-gray-400 text-sm">Room: {classData.room}</p>
                              )}
                            </div>
                            <Badge variant="success">
                              <CheckCircle className="w-4 h-4" />
                              <span className="ml-1">ACTIVE</span>
                            </Badge>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </Card>
              </motion.div>
            )}

          {/* Policies Tab */}
          {activeTab === 'policies' && (
              <motion.div
                key="policies"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="p-8">
                  <div className="flex justify-between items-center mb-6">
                    <motion.h3
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-2xl font-bold"
                    >
                      Internet Policies
                    </motion.h3>
                    <Button
                      onClick={() => setCreatePolicyDialog({ ...createPolicyDialog, open: true })}
                      icon={Plus}
                    >
                      Create Policy
                    </Button>
                  </div>
                  {policies.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-12"
                    >
                      <Shield className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-400">No policies created yet</p>
                    </motion.div>
                  ) : (
                    <div className="grid gap-4">
                      {policies.map((policy, index) => (
                        <motion.div
                          key={policy.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="glass rounded-xl p-4 border border-white/10 card-hover"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-bold text-lg text-primary">{policy.name}</h4>
                              <p className="text-gray-400 text-sm">{policy.description}</p>
                              <Badge variant="info" className="mt-2">
                                {policy.mode.toUpperCase()}
                              </Badge>
                            </div>
                            <Button
                              variant="secondary"
                              icon={Settings}
                            >
                              Edit
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </Card>
              </motion.div>
            )}
        </AnimatePresence>

        {/* Create Class Dialog */}
        <Modal
          isOpen={createClassDialog.open}
          onClose={() => setCreateClassDialog({ open: false, name: '', grade: '', room: '' })}
          title="Create New Class"
        >
          <div className="space-y-4">
            <Input
              label="Class Name"
              value={createClassDialog.name}
              onChange={(e) => setCreateClassDialog({ ...createClassDialog, name: e.target.value })}
              placeholder="e.g., Class 10A"
            />
            <Input
              label="Grade"
              value={createClassDialog.grade}
              onChange={(e) => setCreateClassDialog({ ...createClassDialog, grade: e.target.value })}
              placeholder="e.g., 10th Grade"
            />
            <Input
              label="Room (Optional)"
              value={createClassDialog.room}
              onChange={(e) => setCreateClassDialog({ ...createClassDialog, room: e.target.value })}
              placeholder="e.g., Room 101"
            />
            <div className="flex gap-2">
              <Button
                onClick={async () => {
                  try {
                    await axios.post('/api/classes', {
                      name: createClassDialog.name,
                      grade: createClassDialog.grade,
                      room: createClassDialog.room
                    })
                    showNotification('success', 'Class created successfully')
                    setCreateClassDialog({ open: false, name: '', grade: '', room: '' })
                    fetchClasses()
                  } catch (err) {
                    showNotification('error', 'Failed to create class')
                  }
                }}
                className="flex-1"
              >
                Create Class
              </Button>
              <Button
                variant="secondary"
                onClick={() => setCreateClassDialog({ open: false, name: '', grade: '', room: '' })}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </Modal>

        {/* Create Policy Dialog */}
        <Modal
          isOpen={createPolicyDialog.open}
          onClose={() => setCreatePolicyDialog({ open: false, name: '', mode: 'whitelist' })}
          title="Create New Policy"
        >
          <div className="space-y-4">
            <Input
              label="Policy Name"
              value={createPolicyDialog.name}
              onChange={(e) => setCreatePolicyDialog({ ...createPolicyDialog, name: e.target.value })}
              placeholder="e.g., Exam Mode"
            />
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Policy Mode</label>
              <select
                value={createPolicyDialog.mode}
                onChange={(e) => setCreatePolicyDialog({ ...createPolicyDialog, mode: e.target.value })}
                className="input-field"
              >
                <option value="whitelist">Whitelist (Only allowed sites)</option>
                <option value="blacklist">Blacklist (Block specific sites)</option>
                <option value="restricted">Restricted (Educational only)</option>
                <option value="full">Full Access</option>
              </select>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={async () => {
                  try {
                    await axios.post('/api/policies', {
                      name: createPolicyDialog.name,
                      mode: createPolicyDialog.mode
                    })
                    showNotification('success', 'Policy created successfully')
                    setCreatePolicyDialog({ open: false, name: '', mode: 'whitelist' })
                    fetchPolicies()
                  } catch (err) {
                    showNotification('error', 'Failed to create policy')
                  }
                }}
                className="flex-1"
              >
                Create Policy
              </Button>
              <Button
                variant="secondary"
                onClick={() => setCreatePolicyDialog({ open: false, name: '', mode: 'whitelist' })}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </Modal>
      </main>
    </div>
  )
}

export default AdminDashboard
