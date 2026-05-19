import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'
import { User, Mail, Calendar, Shield, Edit, Save, X, Check } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Badge from '../components/ui/Badge'
import AnimatedBackground from '../components/animations/AnimatedBackground'
import { useNotification } from '../hooks/useNotification'

function Profile() {
  const { user } = useAuth()
  const { notification, showNotification, hideNotification } = useNotification()
  const [profile, setProfile] = useState(null)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    email: ''
  })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await axios.get('/api/auth/profile')
      setProfile(response.data)
      setFormData({
        full_name: response.data.full_name || '',
        email: response.data.email || ''
      })
    } catch (err) {
      console.error('Error fetching profile:', err)
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    try {
      await axios.put('/api/auth/profile', formData)
      setProfile({ ...profile, ...formData })
      setEditing(false)
      showNotification('success', 'Profile updated successfully')
    } catch (err) {
      showNotification('error', 'Error updating profile')
    }
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-darker flex items-center justify-center">
        <AnimatedBackground />
        <Card className="p-8 relative z-10">
          <div className="text-center">Loading...</div>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-darker">
      <AnimatedBackground />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="container mx-auto px-6 py-8 relative z-10"
      >
        <Card className="max-w-2xl mx-auto p-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center mb-8"
          >
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              className="inline-block mb-4"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto shadow-lg shadow-primary/25">
                <User className="w-10 h-10 text-white" />
              </div>
            </motion.div>
            <h2 className="text-3xl font-bold gradient-text mb-2">User Profile</h2>
            <p className="text-gray-400">Manage your account information</p>
          </motion.div>

          {/* Notification */}
          <AnimatePresence>
            {notification && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`mb-6 p-4 rounded-lg ${
                  notification.type === 'success' ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'
                }`}
              >
                {notification.message}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Profile Info */}
          <div className="space-y-6">
            {/* Username */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <label className="block text-gray-400 text-sm mb-2">Username</label>
              <div className="glass rounded-lg px-4 py-3 text-white flex items-center gap-3">
                <User className="w-5 h-5 text-primary" />
                <span>{profile.username}</span>
              </div>
            </motion.div>

            {/* Role */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <label className="block text-gray-400 text-sm mb-2">Role</label>
              <div className="glass rounded-lg px-4 py-3 text-white flex items-center gap-3">
                <Shield className="w-5 h-5 text-primary" />
                <Badge variant={profile.role === 'admin' ? 'primary' : 'secondary'}>
                  {profile.role.toUpperCase()}
                </Badge>
              </div>
            </motion.div>

            {editing ? (
              <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleUpdate}
                className="space-y-4"
              >
                <Input
                  label="Full Name"
                  icon={User}
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                />

                <Input
                  label="Email"
                  icon={Mail}
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />

                <div className="flex gap-2">
                  <Button type="submit" icon={Save}>
                    Save Changes
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setEditing(false)
                      setFormData({
                        full_name: profile.full_name || '',
                        email: profile.email || ''
                      })
                    }}
                    icon={X}
                  >
                    Cancel
                  </Button>
                </div>
              </motion.form>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <label className="block text-gray-400 text-sm mb-2">Full Name</label>
                  <div className="glass rounded-lg px-4 py-3 text-white flex items-center gap-3">
                    <User className="w-5 h-5 text-gray-400" />
                    <span>{profile.full_name || 'Not set'}</span>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <label className="block text-gray-400 text-sm mb-2">Email</label>
                  <div className="glass rounded-lg px-4 py-3 text-white flex items-center gap-3">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <span>{profile.email || 'Not set'}</span>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <label className="block text-gray-400 text-sm mb-2">Member Since</label>
                  <div className="glass rounded-lg px-4 py-3 text-white flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <span>{new Date(profile.created_at).toLocaleDateString()}</span>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <Button onClick={() => setEditing(true)} icon={Edit} className="w-full">
                    Edit Profile
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

export default Profile
