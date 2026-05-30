import { useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Plus, X, ChevronLeft, ChevronRight, Clock, MapPin, Users } from 'lucide-react'

function CalendarPanel({ onClose }) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [events] = useState([
    { id: 1, title: 'Réunion équipe', date: '2026-05-30', time: '10:00', location: 'Salle de réunion A', attendees: 8, color: '#f97316' },
    { id: 2, title: 'Présentation projet', date: '2026-05-31', time: '14:00', location: 'Salle de conférence', attendees: 24, color: '#22c55e' },
    { id: 3, title: 'Review design', date: '2026-06-01', time: '16:00', location: 'Online', attendees: 5, color: '#3b82f6' },
    { id: 4, title: 'Sprint planning', date: '2026-06-02', time: '09:00', location: 'Salle de réunion B', attendees: 12, color: '#a855f7' },
    { id: 5, title: 'Démo client', date: '2026-06-03', time: '11:00', location: 'Salle de présentation', attendees: 15, color: '#ef4444' },
  ])

  const getDaysInMonth = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDay = firstDay.getDay()
    
    const days = []
    for (let i = 0; i < startingDay; i++) {
      days.push(null)
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i)
    }
    return days
  }

  const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']
  const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']

  const days = getDaysInMonth(currentDate)
  const today = new Date()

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
          <Calendar style={{ width: '24px', height: '24px' }} />
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ background: '#16171a', borderBottom: '1px solid #32333a', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Calendar style={{ width: '24px', height: '24px', color: '#f97316' }} />
            <h2 style={{ color: '#f0efed', fontWeight: 600, fontSize: '20px' }}>Calendrier</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button style={{ padding: '10px 16px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 14px rgba(249,115,22,0.35)' }}>
              <Plus style={{ width: '18px', height: '18px' }} />
              Nouvel événement
            </button>
            <button onClick={onClose} style={{ padding: '8px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }}>
              <X style={{ width: '24px', height: '24px' }} />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))} style={{ padding: '8px', background: '#1d1e22', border: '1px solid #32333a', borderRadius: '8px', color: '#9a9894', cursor: 'pointer' }}>
              <ChevronLeft style={{ width: '20px', height: '20px' }} />
            </button>
            <h3 style={{ color: '#f0efed', fontWeight: 600, fontSize: '18px' }}>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h3>
            <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))} style={{ padding: '8px', background: '#1d1e22', border: '1px solid #32333a', borderRadius: '8px', color: '#9a9894', cursor: 'pointer' }}>
              <ChevronRight style={{ width: '20px', height: '20px' }} />
            </button>
          </div>

          {/* Day Headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', marginBottom: '12px' }}>
            {dayNames.map((day) => (
              <div key={day} style={{ textAlign: 'center', padding: '12px', color: '#9a9894', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase' }}>
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', marginBottom: '32px' }}>
            {days.map((day, index) => {
              if (!day) return <div key={index} />
              const isToday = day === today.getDate() && currentDate.getMonth() === today.getMonth() && currentDate.getFullYear() === today.getFullYear()
              const hasEvent = events.some(e => {
                const eventDate = new Date(e.date)
                return eventDate.getDate() === day && eventDate.getMonth() === currentDate.getMonth() && eventDate.getFullYear() === currentDate.getFullYear()
              })
              
              return (
                <motion.div
                  key={day}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.02 }}
                  style={{
                    padding: '12px',
                    background: isToday ? 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)' : '#1d1e22',
                    borderRadius: '12px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    border: hasEvent ? '2px solid #f97316' : '1px solid #32333a',
                    transition: 'all 0.18s',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => !isToday && (e.currentTarget.style.borderColor = '#f97316')}
                  onMouseLeave={(e) => !isToday && (e.currentTarget.style.borderColor = hasEvent ? '#f97316' : '#32333a')}
                >
                  <span style={{ color: isToday ? '#fff' : '#f0efed', fontSize: '14px', fontWeight: 600 }}>{day}</span>
                  {hasEvent && (
                    <div style={{ width: '6px', height: '6px', background: '#f97316', borderRadius: '100%', position: 'absolute', bottom: '8px', left: '50%', transform: 'translateX(-50%)' }} />
                  )}
                </motion.div>
              )
            })}
          </div>

          {/* Upcoming Events */}
          <div>
            <h4 style={{ color: '#f0efed', fontWeight: 600, fontSize: '16px', marginBottom: '16px' }}>Événements à venir</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {events.map((event, index) => (
                <motion.div
                  key={event.id}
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
                    borderLeft: `4px solid ${event.color}`,
                    transition: 'all 0.18s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = event.color}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = '#32333a'}
                >
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${event.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Calendar style={{ width: '24px', height: '24px', color: event.color }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h5 style={{ color: '#f0efed', fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>{event.title}</h5>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#9a9894' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock style={{ width: '14px', height: '14px' }} />
                        {event.time}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin style={{ width: '14px', height: '14px' }} />
                        {event.location}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Users style={{ width: '14px', height: '14px' }} />
                        {event.attendees}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default CalendarPanel
