import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Mail, Calendar, Shield, Edit, Save, X, Check, ArrowLeft } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Badge from '../components/ui/Badge'
import AnimatedBackground from '../components/animations/AnimatedBackground'
import { useNotification } from '../hooks/useNotification'
import { useAuthStore } from '../store/auth.store'
import { useCurrentUser, useUpdateProfile } from '../hooks/useAuth'
import { CardSkeleton } from '../components/ui/LoadingSkeleton'

function Profile() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const { notification, showNotification, hideNotification } = useNotification()
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    email: ''
  })

  console.log('Profile.jsx: Current user from auth store:', user)
  console.log('Profile.jsx: isAuthenticated:', useAuthStore.getState().isAuthenticated)

  // Use React Query hooks for data fetching
  const { data: profile, isLoading, refetch } = useCurrentUser()
  const updateProfile = useUpdateProfile()

  useEffect(() => {
    console.log('Profile.jsx: Profile data changed:', profile)
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        email: profile.email || ''
      })
    }
  }, [profile])

  const handleUpdate = async (e) => {
    e.preventDefault()
    try {
      await updateProfile.mutateAsync(formData)
      refetch()
      setEditing(false)
      showNotification('success', 'Profile updated successfully')
    } catch (err) {
      showNotification('error', 'Error updating profile')
    }
  }

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0e0f11', fontFamily: '"Outfit", sans-serif' }}>
        <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
          <div className="saas-form-body">
            <div style={{ textAlign: 'center', padding: '40px', color: '#9a9894' }}>
              Chargement...
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!profile) {
    console.log('Profile.jsx: No profile data found');
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0e0f11', fontFamily: '"Outfit", sans-serif' }}>
        <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
          <div className="saas-form-body">
            <div style={{ textAlign: 'center', padding: '40px', color: '#9a9894' }}>
              Profil non trouvé
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0e0f11', fontFamily: '"Outfit", sans-serif' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="saas-content"
      >
        <div className="saas-content-inner" style={{ gridTemplateColumns: '1fr', maxWidth: '600px' }}>
        <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
          {/* Back Button */}
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => navigate(-1)}
            style={{
              padding: '8px 16px',
              background: '#1d1e22',
              border: '1px solid #32333a',
              borderRadius: '8px',
              color: '#9a9894',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px',
              transition: 'all 0.18s'
            }}
            whileHover={{ scale: 1.02, background: '#25262a' }}
            whileTap={{ scale: 0.98 }}
          >
            <ArrowLeft style={{ width: '14px', height: '14px' }} />
            Retour
          </motion.button>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="saas-form-card-head"
            style={{ textAlign: 'center' }}
          >
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              style={{ display: 'inline-block', marginBottom: '16px' }}
            >
              <div style={{
                width: '80px',
                height: '80px',
                background: '#f97316',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                boxShadow: '0 4px 14px rgba(249,115,22,0.35)'
              }}>
                <User style={{ width: '40px', height: '40px', color: '#fff' }} />
              </div>
            </motion.div>
            <div className="saas-head-eyebrow">Profil</div>
            <div className="saas-head-title">Profil utilisateur</div>
          </motion.div>

          {/* Notification */}
          <AnimatePresence>
            {notification && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                style={{
                  marginBottom: '24px',
                  padding: '12px 16px',
                  borderRadius: '11px',
                  background: notification.type === 'success' ? 'rgba(74,222,128,0.10)' : 'rgba(239,68,68,0.10)',
                  border: notification.type === 'success' ? '1px solid rgba(74,222,128,0.2)' : '1px solid rgba(239,68,68,0.2)',
                  color: notification.type === 'success' ? '#4ade80' : '#ef4444',
                  fontSize: '14px'
                }}
              >
                {notification.message}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Profile Info */}
          <div className="saas-form-body">
            {/* Username */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="saas-fld">
                <label>Nom d'utilisateur</label>
                <div style={{
                  background: '#1d1e22',
                  border: '1px solid #32333a',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  color: '#f0efed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <User style={{ width: '16px', height: '16px', color: '#f97316' }} />
                  <span>{profile.username}</span>
                </div>
              </div>
            </motion.div>

            {/* Role */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="saas-fld">
                <label>Rôle</label>
                <div style={{
                  background: '#1d1e22',
                  border: '1px solid #32333a',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  color: '#f0efed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <Shield style={{ width: '16px', height: '16px', color: '#f97316' }} />
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: '100px',
                    fontSize: '11px',
                    fontWeight: 600,
                    background: profile.role === 'admin' ? 'rgba(249,115,22,0.20)' : 'rgba(156,152,148,0.20)',
                    color: profile.role === 'admin' ? '#f97316' : '#9a9894'
                  }}>
                    {profile.role.toUpperCase()}
                  </span>
                </div>
              </div>
            </motion.div>

            {editing ? (
              <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleUpdate}
              >
                <div className="saas-fld">
                  <label>
                    Nom complet
                    <span className="saas-required">*</span>
                  </label>
                  <input
                    type="text"
                    className="saas-input"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  />
                </div>

                <div className="saas-fld">
                  <label>
                    Email
                    <span className="saas-required">*</span>
                  </label>
                  <input
                    type="email"
                    className="saas-input"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="saas-btn-row">
                  <button type="submit" className="saas-btn-primary">
                    Enregistrer
                  </button>
                  <button
                    type="button"
                    className="saas-btn-secondary"
                    onClick={() => {
                      setEditing(false)
                      setFormData({
                        full_name: profile.full_name || '',
                        email: profile.email || ''
                      })
                    }}
                  >
                    Annuler
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="saas-fld">
                    <label>Nom complet</label>
                    <div style={{
                      background: '#1d1e22',
                      border: '1px solid #32333a',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      color: '#f0efed',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}>
                      <User style={{ width: '16px', height: '16px', color: '#9a9894' }} />
                      <span>{profile.full_name || 'Non défini'}</span>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <div className="saas-fld">
                    <label>Email</label>
                    <div style={{
                      background: '#1d1e22',
                      border: '1px solid #32333a',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      color: '#f0efed',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}>
                      <Mail style={{ width: '16px', height: '16px', color: '#9a9894' }} />
                      <span>{profile.email || 'Non défini'}</span>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <div className="saas-fld">
                    <label>Membre depuis</label>
                    <div style={{
                      background: '#1d1e22',
                      border: '1px solid #32333a',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      color: '#f0efed',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}>
                      <Calendar style={{ width: '16px', height: '16px', color: '#9a9894' }} />
                      <span>{new Date(profile.created_at).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <button
                    onClick={() => setEditing(true)}
                    className="saas-btn-primary"
                    style={{ width: '100%' }}
                  >
                    Modifier le profil
                  </button>
                </motion.div>
              </motion.div>
            )}
          </div>
        </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Profile
