import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, GraduationCap } from 'lucide-react'
import Chat from '../components/chat/Chat'
import { useAuthStore } from '../store/auth.store'

function TeachersChat() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)

  // Only teachers and admins can access this chat
  if (user.role !== 'TEACHER' && user.role !== 'ADMIN') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0e0f11', fontFamily: '"Outfit", sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 700, color: '#f0efed', marginBottom: '16px' }}>Accès refusé</div>
          <div style={{ color: '#9a9894' }}>Ce chat est réservé aux enseignants et administrateurs.</div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0e0f11', fontFamily: '"Outfit", sans-serif', padding: '24px' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ maxWidth: '1200px', margin: '0 auto' }}
      >
        {/* Header */}
        <nav className="saas-nav" style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/dashboard')}
              style={{
                padding: '8px 12px',
                background: '#1d1e22',
                border: '1px solid #32333a',
                borderRadius: '8px',
                color: '#9a9894',
                cursor: 'pointer',
                transition: 'all 0.18s',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <ArrowLeft style={{ width: '16px', height: '16px' }} />
            </motion.button>
            <div>
              <div className="saas-head-eyebrow">Communication</div>
              <div className="saas-head-title">Chat enseignants</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#9a9894', fontSize: '13px' }}>
            <GraduationCap style={{ width: '16px', height: '16px' }} />
            <span>Enseignants & Admins</span>
          </div>
        </nav>

        {/* Chat Component */}
        <div style={{ height: 'calc(100vh - 200px)' }}>
          <Chat chatType="teachers" />
        </div>
      </motion.div>
    </div>
  )
}

export default TeachersChat
