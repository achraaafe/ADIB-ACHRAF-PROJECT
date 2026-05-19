import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useNotification } from '../hooks/useNotification'
import { Users, Clock, Shield, Globe, CheckCircle, XCircle, AlertCircle, LogOut, Sun, Moon, Calendar, Settings } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import AnimatedBackground from '../components/animations/AnimatedBackground'
import io from 'socket.io-client'

const socket = io('http://localhost:5000')

function TeacherDashboard() {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const { notification, showNotification, hideNotification } = useNotification()
  const [activeTab, setActiveTab] = useState('classes')
  const [classes, setClasses] = useState([])
  const [requests, setRequests] = useState([])
  const [activePolicies, setActivePolicies] = useState({})
  const [selectedClass, setSelectedClass] = useState(null)
  const [overrideDialog, setOverrideDialog] = useState({ open: false, classId: null, policyId: null })

  useEffect(() => {
    if (user) {
      socket.emit('join-user', user.id)
      fetchClasses()
      fetchRequests()
    }

    // Listen for policy changes
    socket.on('policy-changed', (data) => {
      setActivePolicies(prev => ({
        ...prev,
        [data.class_id]: data.new_policy_id
      }))
      showNotification('info', `Policy changed for ${data.class_name}`)
    })

    return () => {
      socket.off('policy-changed')
    }
  }, [user])

  const fetchClasses = async () => {
    try {
      const response = await axios.get('/api/classes')
      setClasses(response.data)
      
      // Fetch active policies for each class
      for (const classData of response.data) {
        try {
          const policyResponse = await axios.get(`/api/timetables/active/${classData.id}`)
          setActivePolicies(prev => ({
            ...prev,
            [classData.id]: policyResponse.data.policy?.id || null
          }))
        } catch (err) {
          console.error('Error fetching active policy:', err)
        }
      }
    } catch (err) {
      console.error('Error fetching classes:', err)
    }
  }

  const fetchRequests = async () => {
    try {
      const response = await axios.get('/api/requests')
      setRequests(response.data)
    } catch (err) {
      console.error('Error fetching requests:', err)
    }
  }

  const handleApprove = async (requestId) => {
    try {
      await axios.put(`/api/admin/requests/${requestId}`, { status: 'approved' })
      showNotification('success', 'Request approved')
      fetchRequests()
    } catch (err) {
      showNotification('error', 'Failed to approve request')
    }
  }

  const handleReject = async (requestId) => {
    try {
      await axios.put(`/api/admin/requests/${requestId}`, { status: 'rejected' })
      showNotification('success', 'Request rejected')
      fetchRequests()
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
            EDUNET - Teacher
          </motion.h1>
          <div className="flex items-center gap-4">
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-gray-300"
            >
              {user?.full_name || user?.username}
            </motion.span>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className="p-2 rounded-lg glass"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={logout}
              className="btn-secondary text-sm"
            >
              <LogOut className="w-4 h-4" />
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
          className="flex gap-2 mb-8"
        >
          {[
            { id: 'classes', icon: Users, label: 'My Classes' },
            { id: 'requests', icon: Shield, label: 'Access Requests' },
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab(tab.id)}
              className={`sidebar-link ${activeTab === tab.id ? 'active' : ''}`}
            >
              <tab.icon className="w-5 h-5" />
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
              <Card className="p-8">
                <motion.h2
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-2xl font-bold mb-6"
                >
                  My Classes
                </motion.h2>
                {classes.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-400">No classes assigned</p>
                  </motion.div>
                ) : (
                  <div className="grid gap-6">
                    {classes.map((classData, index) => (
                      <motion.div
                        key={classData.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass rounded-xl p-6 border border-white/10 card-hover"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-bold text-primary">{classData.name}</h3>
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
                        
                        <div className="bg-darker/50 rounded-lg p-4 mb-4">
                          <p className="text-gray-400 text-xs mb-2">Current Policy</p>
                          <div className="flex items-center gap-2">
                            <Shield className="w-5 h-5 text-primary" />
                            <span className="text-lg font-semibold">
                              {activePolicies[classData.id] ? 'Active' : 'No Policy'}
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="secondary"
                            onClick={() => setSelectedClass(classData)}
                            icon={Calendar}
                          >
                            View Timetable
                          </Button>
                          <Button
                            onClick={() => setOverrideDialog({ open: true, classId: classData.id, policyId: activePolicies[classData.id] })}
                            icon={Settings}
                          >
                            Override Policy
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
                {requests.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <Shield className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-400">No pending requests</p>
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
      </main>
    </div>
  )
}

export default TeacherDashboard
