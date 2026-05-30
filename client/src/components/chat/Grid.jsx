import { useState } from 'react'
import { motion } from 'framer-motion'
import { Grid, X, Layout, MessageSquare, Users, Calendar, FileText, Phone, Activity, ChevronRight, Star, Clock } from 'lucide-react'

function GridPanel({ onClose }) {
  const [widgets] = useState([
    { id: 1, title: 'Messages', icon: MessageSquare, color: '#f97316', count: 24, trend: '+12%' },
    { id: 2, title: 'Équipes', icon: Users, color: '#22c55e', count: 8, trend: '+2%' },
    { id: 3, title: 'Événements', icon: Calendar, color: '#3b82f6', count: 5, trend: '+5%' },
    { id: 4, title: 'Fichiers', icon: FileText, color: '#a855f7', count: 156, trend: '+18%' },
    { id: 5, title: 'Appels', icon: Phone, color: '#ef4444', count: 12, trend: '+8%' },
    { id: 6, title: 'Activité', icon: Activity, color: '#f97316', count: 89, trend: '+25%' },
  ])

  const [recentActivities] = useState([
    { id: 1, user: 'Jean Dupont', action: 'a envoyé un message', time: 'Il y a 2 min', avatar: 'J' },
    { id: 2, user: 'Marie Martin', action: 'a partagé un fichier', time: 'Il y a 5 min', avatar: 'M' },
    { id: 3, user: 'Pierre Bernard', action: 's\'est connecté', time: 'Il y a 10 min', avatar: 'P' },
    { id: 4, user: 'Sophie Petit', action: 'a rejoint une équipe', time: 'Il y a 15 min', avatar: 'S' },
  ])

  const [upcomingEvents] = useState([
    { id: 1, title: 'Réunion équipe', time: '10:00', date: 'Aujourd\'hui', color: '#f97316' },
    { id: 2, title: 'Présentation projet', time: '14:00', date: 'Demain', color: '#22c55e' },
    { id: 3, title: 'Review design', time: '16:00', date: 'Demain', color: '#3b82f6' },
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
          <Grid style={{ width: '24px', height: '24px' }} />
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ background: '#16171a', borderBottom: '1px solid #32333a', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Grid style={{ width: '24px', height: '24px', color: '#f97316' }} />
            <h2 style={{ color: '#f0efed', fontWeight: 600, fontSize: '20px' }}>Tableau de bord</h2>
          </div>
          <button onClick={onClose} style={{ padding: '8px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }}>
            <X style={{ width: '24px', height: '24px' }} />
          </button>
        </div>

        {/* Dashboard Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          {/* Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '32px' }}>
            {widgets.map((widget, index) => (
              <motion.div
                key={widget.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                style={{
                  padding: '24px',
                  background: '#1d1e22',
                  borderRadius: '16px',
                  border: '1px solid #32333a',
                  cursor: 'pointer',
                  transition: 'all 0.18s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = widget.color}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = '#32333a'}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${widget.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <widget.icon style={{ width: '24px', height: '24px', color: widget.color }} />
                  </div>
                  <div style={{ padding: '4px 8px', background: `${widget.color}20`, borderRadius: '100px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: widget.color }}>{widget.trend}</span>
                  </div>
                </div>
                <h3 style={{ color: '#f0efed', fontWeight: 600, fontSize: '32px', marginBottom: '4px' }}>{widget.count}</h3>
                <p style={{ color: '#9a9894', fontSize: '14px' }}>{widget.title}</p>
              </motion.div>
            ))}
          </div>

          {/* Two Column Layout */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
            {/* Recent Activity */}
            <div style={{ background: '#1d1e22', borderRadius: '16px', padding: '24px', border: '1px solid #32333a' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h4 style={{ color: '#f0efed', fontWeight: 600, fontSize: '16px' }}>Activité récente</h4>
                <button style={{ padding: '8px', background: 'transparent', border: 'none', color: '#f97316', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                  Voir tout
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {recentActivities.map((activity, index) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
                  >
                    <div style={{ width: '40px', height: '40px', borderRadius: '100px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '14px', fontWeight: 600 }}>
                      {activity.avatar}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '14px', color: '#f0efed', marginBottom: '2px' }}>
                        <span style={{ fontWeight: 600 }}>{activity.user}</span> {activity.action}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock style={{ width: '12px', height: '12px', color: '#9a9894' }} />
                        <span style={{ fontSize: '12px', color: '#9a9894' }}>{activity.time}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Upcoming Events */}
            <div style={{ background: '#1d1e22', borderRadius: '16px', padding: '24px', border: '1px solid #32333a' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h4 style={{ color: '#f0efed', fontWeight: 600, fontSize: '16px' }}>Événements à venir</h4>
                <button style={{ padding: '8px', background: 'transparent', border: 'none', color: '#f97316', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                  Voir tout
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {upcomingEvents.map((event, index) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      background: '#0e0f11',
                      borderRadius: '10px',
                      borderLeft: `3px solid ${event.color}`,
                      cursor: 'pointer',
                      transition: 'all 0.18s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#16171a'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#0e0f11'}
                  >
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '14px', color: '#f0efed', fontWeight: 500, marginBottom: '4px' }}>{event.title}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#9a9894' }}>
                        <Clock style={{ width: '12px', height: '12px' }} />
                        {event.time} • {event.date}
                      </div>
                    </div>
                    <ChevronRight style={{ width: '16px', height: '16px', color: '#9a9894' }} />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ marginTop: '24px', background: '#1d1e22', borderRadius: '16px', padding: '24px', border: '1px solid #32333a' }}>
            <h4 style={{ color: '#f0efed', fontWeight: 600, fontSize: '16px', marginBottom: '20px' }}>Actions rapides</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <button style={{ padding: '16px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 4px 14px rgba(249,115,22,0.35)' }}>
                <MessageSquare style={{ width: '18px', height: '18px' }} />
                Nouveau message
              </button>
              <button style={{ padding: '16px', background: '#1d1e22', border: '1px solid #32333a', borderRadius: '12px', color: '#f0efed', fontSize: '14px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.18s' }} onMouseEnter={(e) => e.currentTarget.style.borderColor = '#f97316'} onMouseLeave={(e) => e.currentTarget.style.borderColor = '#32333a'}>
                <Users style={{ width: '18px', height: '18px', color: '#9a9894' }} />
                Créer une équipe
              </button>
              <button style={{ padding: '16px', background: '#1d1e22', border: '1px solid #32333a', borderRadius: '12px', color: '#f0efed', fontSize: '14px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.18s' }} onMouseEnter={(e) => e.currentTarget.style.borderColor = '#f97316'} onMouseLeave={(e) => e.currentTarget.style.borderColor = '#32333a'}>
                <Calendar style={{ width: '18px', height: '18px', color: '#9a9894' }} />
                Planifier événement
              </button>
              <button style={{ padding: '16px', background: '#1d1e22', border: '1px solid #32333a', borderRadius: '12px', color: '#f0efed', fontSize: '14px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.18s' }} onMouseEnter={(e) => e.currentTarget.style.borderColor = '#f97316'} onMouseLeave={(e) => e.currentTarget.style.borderColor = '#32333a'}>
                <FileText style={{ width: '18px', height: '18px', color: '#9a9894' }} />
                Téléverser fichier
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default GridPanel
