import { useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, Clock, User, MessageSquare, FileText, CheckCircle, AlertCircle, X } from 'lucide-react'

function ActivityPanel({ onClose }) {
  const [activities] = useState([
    { id: 1, type: 'message', user: 'Jean Dupont', action: 'a envoyé un message', time: 'Il y a 2 min', icon: MessageSquare, color: '#f97316' },
    { id: 2, type: 'file', user: 'Marie Martin', action: 'a partagé un fichier', time: 'Il y a 5 min', icon: FileText, color: '#22c55e' },
    { id: 3, type: 'login', user: 'Pierre Bernard', action: 's\'est connecté', time: 'Il y a 10 min', icon: CheckCircle, color: '#3b82f6' },
    { id: 4, type: 'alert', user: 'Système', action: 'nouvelle notification', time: 'Il y a 15 min', icon: AlertCircle, color: '#ef4444' },
    { id: 5, type: 'message', user: 'Sophie Petit', action: 'a répondu à un message', time: 'Il y a 20 min', icon: MessageSquare, color: '#f97316' },
    { id: 6, type: 'file', user: 'Luc Dubois', action: 'a téléchargé un fichier', time: 'Il y a 25 min', icon: FileText, color: '#22c55e' },
    { id: 7, type: 'login', user: 'Claire Moreau', action: 's\'est déconnecté', time: 'Il y a 30 min', icon: CheckCircle, color: '#3b82f6' },
    { id: 8, type: 'message', user: 'Marc Leroy', action: 'a modifié un message', time: 'Il y a 35 min', icon: MessageSquare, color: '#f97316' },
  ])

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
          <Activity style={{ width: '24px', height: '24px' }} />
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ background: '#16171a', borderBottom: '1px solid #32333a', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Activity style={{ width: '24px', height: '24px', color: '#f97316' }} />
            <h2 style={{ color: '#f0efed', fontWeight: 600, fontSize: '20px' }}>Activité</h2>
          </div>
          <button onClick={onClose} style={{ padding: '8px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }}>
            <X style={{ width: '24px', height: '24px' }} />
          </button>
        </div>

        {/* Activity List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {activities.map((activity, index) => (
              <motion.div
                key={activity.id}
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
                <div style={{ width: '44px', height: '44px', borderRadius: '100px', background: `${activity.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <activity.icon style={{ width: '20px', height: '20px', color: activity.color }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 600, color: '#f0efed' }}>{activity.user}</span>
                    <span style={{ fontSize: '13px', color: '#9a9894' }}>{activity.action}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Clock style={{ width: '12px', height: '12px', color: '#9a9894' }} />
                    <span style={{ fontSize: '12px', color: '#9a9894' }}>{activity.time}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default ActivityPanel
