import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Users } from 'lucide-react'
import Chat from '../components/chat/Chat'
import { useMyClasses } from '../hooks/useClasses'

function ClassChat() {
  const navigate = useNavigate()
  const { classId } = useParams()
  const { data: classes = [] } = useMyClasses()
  
  const currentClass = classes.find(c => c.id === parseInt(classId))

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
              <div className="saas-head-eyebrow">Classe</div>
              <div className="saas-head-title">{currentClass?.name || `Classe ${classId}`}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#9a9894', fontSize: '13px' }}>
            <Users style={{ width: '16px', height: '16px' }} />
            <span>Membres de la classe</span>
          </div>
        </nav>

        {/* Chat Component */}
        <div style={{ height: 'calc(100vh - 200px)' }}>
          <Chat chatType="class" classId={classId} />
        </div>
      </motion.div>
    </div>
  )
}

export default ClassChat
