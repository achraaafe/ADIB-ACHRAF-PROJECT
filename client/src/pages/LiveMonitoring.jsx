import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useNotification } from '../hooks/useNotification'
import { Activity, Shield, Clock, Users, ArrowLeft, RefreshCw } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import AnimatedBackground from '../components/animations/AnimatedBackground'
import { websocketService } from '../services/websocket.service'

function LiveMonitoring() {
  const { user } = useAuth()
  const { isDark } = useTheme()
  const navigate = useNavigate()
  const { notification, showNotification } = useNotification()
  
  const [classes, setClasses] = useState([])
  const [activePolicies, setActivePolicies] = useState({})
  const [currentTime, setCurrentTime] = useState(new Date())
  const [lastUpdate, setLastUpdate] = useState(new Date())

  useEffect(() => {
    if (user) {
      websocketService.connect()
      websocketService.emitAdminJoin()
      fetchClasses()
      fetchActivePolicies()
    }

    // Listen for policy changes
    const handlePolicyChanged = (data) => {
      console.log('🔄 Policy changed event received:', data)
      setActivePolicies(prev => ({
        ...prev,
        [data.class_id]: data.new_policy_id
      }))
      setLastUpdate(new Date())
      showNotification('info', `Policy changed for ${data.class_name}`)
    }

    // Register event listener
    websocketService.onPolicyChanged(handlePolicyChanged)

    // Update current time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    // Refresh active policies every 30 seconds
    const policyInterval = setInterval(() => {
      fetchActivePolicies()
    }, 30000)

    return () => {
      console.log('🧹 Cleaning up LiveMonitoring WebSocket listeners')
      websocketService.off('policy-changed')
      clearInterval(timeInterval)
      clearInterval(policyInterval)
    }
  }, [user, showNotification])

  const fetchClasses = async () => {
    try {
      const response = await axios.get('/api/classes')
      setClasses(response.data)
    } catch (err) {
      console.error('Error fetching classes:', err)
    }
  }

  const fetchActivePolicies = async () => {
    try {
      const promises = classes.map(async (classData) => {
        try {
          const response = await axios.get(`/api/timetables/active/${classData.id}`)
          return { class_id: classData.id, policy_id: response.data.policy?.id || null }
        } catch (err) {
          return { class_id: classData.id, policy_id: null }
        }
      })
      
      const results = await Promise.all(promises)
      const policyMap = {}
      results.forEach(r => {
        policyMap[r.class_id] = r.policy_id
      })
      setActivePolicies(policyMap)
      setLastUpdate(new Date())
    } catch (err) {
      console.error('Error fetching active policies:', err)
    }
  }

  const getCurrentDay = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    return days[currentTime.getDay()]
  }

  const getCurrentTime = () => {
    return currentTime.toTimeString().slice(0, 5)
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
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/admin')}
              className="btn-secondary"
            >
              <ArrowLeft className="w-4 h-4" />
            </motion.button>
            <div>
              <motion.h1 className="text-2xl font-bold gradient-text">
                Live Monitoring
              </motion.h1>
              <p className="text-gray-400 text-sm">
                Real-time class internet status
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">{getCurrentTime()}</div>
              <div className="text-sm text-gray-400">{getCurrentDay()}</div>
            </div>
            <Button
              variant="secondary"
              onClick={fetchActivePolicies}
              icon={RefreshCw}
            >
              Refresh
            </Button>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8 relative z-10">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <Users className="w-8 h-8 text-primary" />
              <div>
                <div className="text-2xl font-bold">{classes.length}</div>
                <div className="text-sm text-gray-400">Total Classes</div>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <Shield className="w-8 h-8 text-success" />
              <div>
                <div className="text-2xl font-bold">
                  {Object.values(activePolicies).filter(p => p !== null).length}
                </div>
                <div className="text-sm text-gray-400">Active Policies</div>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <Activity className="w-8 h-8 text-warning" />
              <div>
                <div className="text-2xl font-bold">
                  {Object.values(activePolicies).filter(p => p === null).length}
                </div>
                <div className="text-sm text-gray-400">No Policy</div>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <Clock className="w-8 h-8 text-info" />
              <div>
                <div className="text-2xl font-bold">
                  {Math.floor((new Date() - lastUpdate) / 1000)}s
                </div>
                <div className="text-sm text-gray-400">Last Update</div>
              </div>
            </div>
          </Card>
        </div>

        {/* Classes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((classData, index) => {
            const activePolicyId = activePolicies[classData.id]
            return (
              <motion.div
                key={classData.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="p-6 h-full">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-primary">{classData.name}</h3>
                      <p className="text-gray-400 text-sm">Grade: {classData.grade}</p>
                      {classData.room && (
                        <p className="text-gray-400 text-sm">Room: {classData.room}</p>
                      )}
                    </div>
                    <Badge variant={activePolicyId ? 'success' : 'warning'}>
                      {activePolicyId ? 'Protected' : 'Open'}
                    </Badge>
                  </div>

                  <div className="bg-darker/50 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="w-5 h-5 text-primary" />
                      <span className="text-sm font-semibold">Current Policy</span>
                    </div>
                    {activePolicyId ? (
                      <div className="text-sm text-gray-300">
                        Policy ID: {activePolicyId}
                      </div>
                    ) : (
                      <div className="text-sm text-gray-400">
                        No active policy - Full access
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => navigate(`/timetable/${classData.id}`)}
                      className="flex-1 text-sm"
                    >
                      View Timetable
                    </Button>
                    <Button
                      onClick={() => navigate(`/policy/${classData.id}`)}
                      className="flex-1 text-sm"
                    >
                      Assign Policy
                    </Button>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </div>

        {classes.length === 0 && (
          <Card className="p-12 text-center">
            <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-400">No classes to monitor</p>
          </Card>
        )}
      </main>
    </div>
  )
}

export default LiveMonitoring
