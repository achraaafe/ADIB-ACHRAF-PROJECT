import { useState } from 'react'
import { motion } from 'framer-motion'
import { Phone, Video, X, Plus, Search, Clock, User, Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff, Monitor, MessageSquare } from 'lucide-react'

function CallsPanel({ onClose }) {
  const [calls] = useState([
    { id: 1, name: 'Jean Dupont', type: 'video', duration: '15 min', time: 'Il y a 2 heures', status: 'completed', avatar: 'J' },
    { id: 2, name: 'Marie Martin', type: 'audio', duration: '8 min', time: 'Il y a 5 heures', status: 'completed', avatar: 'M' },
    { id: 3, name: 'Pierre Bernard', type: 'video', duration: '22 min', time: 'Hier', status: 'missed', avatar: 'P' },
    { id: 4, name: 'Sophie Petit', type: 'audio', duration: '12 min', time: 'Hier', status: 'completed', avatar: 'S' },
    { id: 5, name: 'Luc Dubois', type: 'video', duration: '45 min', time: 'Il y a 2 jours', status: 'completed', avatar: 'L' },
  ])

  const [isInCall, setIsInCall] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: '#0e0f11',
        fontFamily: '"Outfit", sans-serif',
        zIndex: 1000,
        display: 'flex'
      }}
    >
      {/* Sidebar */}
      <div style={{ width: '72px', background: '#1d1e22', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0', gap: '16px', borderRight: '1px solid #32333a' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '20px', marginBottom: '20px', boxShadow: '0 4px 14px rgba(249,115,22,0.35)' }}>
          T
        </div>
        <button
          onClick={onClose}
          style={{ padding: '14px', borderRadius: '12px', background: 'rgba(249,115,22,0.20)', color: '#f97316', cursor: 'pointer', border: 'none' }}
        >
          <Phone style={{ width: '24px', height: '24px' }} />
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ background: '#16171a', borderBottom: '1px solid #32333a', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Phone style={{ width: '24px', height: '24px', color: '#f97316' }} />
            <h2 style={{ color: '#f0efed', fontWeight: 600, fontSize: '20px' }}>Appels</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button onClick={() => setIsInCall(true)} style={{ padding: '10px 16px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 14px rgba(249,115,22,0.35)' }}>
              <Plus style={{ width: '18px', height: '18px' }} />
              Nouvel appel
            </button>
            <button onClick={onClose} style={{ padding: '8px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }}>
              <X style={{ width: '24px', height: '24px' }} />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div style={{ padding: '20px 24px' }}>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              placeholder="Rechercher des appels..."
              style={{
                width: '100%',
                background: '#1d1e22',
                padding: '12px 16px 12px 44px',
                borderRadius: '12px',
                fontSize: '14px',
                color: '#f0efed',
                border: '1px solid #32333a',
                outline: 'none'
              }}
            />
            <Search style={{ width: '18px', height: '18px', color: '#9a9894', position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
          </div>
        </div>

        {/* Call History */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 24px 24px' }}>
          <h4 style={{ color: '#f0efed', fontWeight: 600, fontSize: '14px', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Historique des appels</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {calls.map((call, index) => (
              <motion.div
                key={call.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '16px',
                  background: '#1d1e22',
                  borderRadius: '12px',
                  border: '1px solid #32333a',
                  transition: 'all 0.18s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = '#f97316'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = '#32333a'}
              >
                <div style={{ width: '48px', height: '48px', borderRadius: '100px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '18px', fontWeight: 600 }}>
                  {call.avatar}
                </div>
                <div style={{ flex: 1 }}>
                  <h5 style={{ color: '#f0efed', fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>{call.name}</h5>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#9a9894' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {call.type === 'video' ? <Video style={{ width: '14px', height: '14px' }} /> : <Phone style={{ width: '14px', height: '14px' }} />}
                      {call.type === 'video' ? 'Vidéo' : 'Audio'}
                    </div>
                    <span>•</span>
                    <span>{call.duration}</span>
                    <span>•</span>
                    <span>{call.time}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button style={{ padding: '10px', background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)', border: 'none', borderRadius: '10px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone style={{ width: '16px', height: '16px' }} />
                  </button>
                  <button style={{ padding: '10px', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', border: 'none', borderRadius: '10px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Video style={{ width: '16px', height: '16px' }} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Active Call Overlay */}
      {isInCall && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: '#0e0f11',
            zIndex: 2000,
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Call Header */}
          <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '100px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '18px', fontWeight: 600 }}>
                J
              </div>
              <div>
                <h3 style={{ color: '#f0efed', fontWeight: 600, fontSize: '18px' }}>Jean Dupont</h3>
                <p style={{ color: '#22c55e', fontSize: '14px' }}>En ligne</p>
              </div>
            </div>
            <button onClick={() => setIsInCall(false)} style={{ padding: '8px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }}>
              <X style={{ width: '24px', height: '24px' }} />
            </button>
          </div>

          {/* Call Content */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
            <div style={{ width: '100%', maxWidth: '800px', aspectRatio: '16/9', background: '#1d1e22', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #32333a' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: '120px', height: '120px', borderRadius: '100px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '48px', fontWeight: 600, margin: '0 auto 20px' }}>
                  J
                </div>
                <h3 style={{ color: '#f0efed', fontWeight: 600, fontSize: '24px', marginBottom: '8px' }}>Jean Dupont</h3>
                <p style={{ color: '#9a9894', fontSize: '16px' }}>00:00:00</p>
              </div>
            </div>
          </div>

          {/* Call Controls */}
          <div style={{ padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
            <button onClick={() => setIsMuted(!isMuted)} style={{ padding: '16px', background: isMuted ? 'rgba(239,68,68,0.20)' : '#1d1e22', border: isMuted ? '1px solid rgba(239,68,68,0.30)' : '1px solid #32333a', borderRadius: '100px', color: isMuted ? '#ef4444' : '#9a9894', cursor: 'pointer' }}>
              {isMuted ? <MicOff style={{ width: '24px', height: '24px' }} /> : <Mic style={{ width: '24px', height: '24px' }} />}
            </button>
            <button onClick={() => setIsVideoOff(!isVideoOff)} style={{ padding: '16px', background: isVideoOff ? 'rgba(239,68,68,0.20)' : '#1d1e22', border: isVideoOff ? '1px solid rgba(239,68,68,0.30)' : '1px solid #32333a', borderRadius: '100px', color: isVideoOff ? '#ef4444' : '#9a9894', cursor: 'pointer' }}>
              {isVideoOff ? <VideoOff style={{ width: '24px', height: '24px' }} /> : <VideoIcon style={{ width: '24px', height: '24px' }} />}
            </button>
            <button style={{ padding: '16px', background: '#1d1e22', border: '1px solid #32333a', borderRadius: '100px', color: '#9a9894', cursor: 'pointer' }}>
              <Monitor style={{ width: '24px', height: '24px' }} />
            </button>
            <button style={{ padding: '16px', background: '#1d1e22', border: '1px solid #32333a', borderRadius: '100px', color: '#9a9894', cursor: 'pointer' }}>
              <MessageSquare style={{ width: '24px', height: '24px' }} />
            </button>
            <button onClick={() => setIsInCall(false)} style={{ padding: '16px', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', border: 'none', borderRadius: '100px', color: '#fff', cursor: 'pointer', boxShadow: '0 4px 14px rgba(239,68,68,0.35)' }}>
              <PhoneOff style={{ width: '24px', height: '24px' }} />
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}

export default CallsPanel
