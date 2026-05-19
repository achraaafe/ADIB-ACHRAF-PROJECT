import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useNotification } from '../hooks/useNotification'
import { Shield, ArrowLeft, Save, CheckCircle, AlertCircle } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import AnimatedBackground from '../components/animations/AnimatedBackground'

function PolicyAssignment() {
  const { user } = useAuth()
  const { isDark } = useTheme()
  const navigate = useNavigate()
  const { classId } = useParams()
  const { notification, showNotification } = useNotification()
  
  const [classData, setClassData] = useState(null)
  const [policies, setPolicies] = useState([])
  const [selectedPolicy, setSelectedPolicy] = useState(null)

  useEffect(() => {
    if (classId) {
      fetchClass()
      fetchPolicies()
    }
  }, [classId])

  const fetchClass = async () => {
    try {
      const response = await axios.get(`/api/classes/${classId}`)
      setClassData(response.data)
      setSelectedPolicy(response.data.policy_id)
    } catch (err) {
      console.error('Error fetching class:', err)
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

  const handleAssignPolicy = async () => {
    try {
      await axios.put(`/api/classes/${classId}`, { policy_id: selectedPolicy })
      showNotification('success', 'Policy assigned successfully')
      fetchClass()
    } catch (err) {
      showNotification('error', 'Failed to assign policy')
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
                Policy Assignment
              </motion.h1>
              <p className="text-gray-400 text-sm">
                {classData?.name || 'Loading...'}
              </p>
            </div>
          </div>
          <Button onClick={handleAssignPolicy} icon={Save}>
            Save Assignment
          </Button>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8 relative z-10">
        <div className="grid gap-6">
          {/* Current Policy */}
          <Card className="p-6">
            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xl font-bold mb-4"
            >
              Current Policy
            </motion.h2>
            {classData?.policy_id ? (
              <div className="flex items-center gap-4">
                <Badge variant="success">
                  <CheckCircle className="w-4 h-4" />
                  <span className="ml-1">Active</span>
                </Badge>
                <span className="text-gray-300">
                  {policies.find(p => p.id === classData.policy_id)?.name || 'Unknown Policy'}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Badge variant="warning">
                  <AlertCircle className="w-4 h-4" />
                  <span className="ml-1">No Policy</span>
                </Badge>
                <span className="text-gray-400">
                  This class has no default policy assigned
                </span>
              </div>
            )}
          </Card>

          {/* Available Policies */}
          <Card className="p-6">
            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xl font-bold mb-4"
            >
              Available Policies
            </motion.h2>
            {policies.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <Shield className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-400">No policies available</p>
              </motion.div>
            ) : (
              <div className="grid gap-4">
                {policies.map((policy, index) => (
                  <motion.div
                    key={policy.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedPolicy(policy.id)}
                    className={`glass rounded-xl p-4 border cursor-pointer transition-all ${
                      selectedPolicy === policy.id
                        ? 'border-primary bg-primary/10'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg text-primary">{policy.name}</h3>
                        <p className="text-gray-400 text-sm">{policy.description}</p>
                        <Badge variant="info" className="mt-2">
                          {policy.mode.toUpperCase()}
                        </Badge>
                      </div>
                      {selectedPolicy === policy.id && (
                        <CheckCircle className="w-6 h-6 text-primary" />
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </Card>

          {/* Remove Policy Option */}
          <Card className="p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-between"
            >
              <div>
                <h3 className="font-bold text-lg">Remove Policy</h3>
                <p className="text-gray-400 text-sm">
                  Remove the default policy from this class
                </p>
              </div>
              <Button
                variant="danger"
                onClick={() => {
                  setSelectedPolicy(null)
                  showNotification('info', 'Policy will be removed on save')
                }}
              >
                Remove
              </Button>
            </motion.div>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default PolicyAssignment
