import { useState } from 'react'
import { motion } from 'framer-motion'
import { Users, Plus, Search, X, Settings, UserPlus, Shield, Crown, Star } from 'lucide-react'

function TeamsPanel({ onClose }) {
  const [teams] = useState([
    { id: 1, name: 'EDUNET Team', members: 24, description: 'Équipe principale du projet', role: 'admin', color: '#f97316' },
    { id: 2, name: 'Development', members: 8, description: 'Développement backend et frontend', role: 'member', color: '#22c55e' },
    { id: 3, name: 'Design', members: 5, description: 'UI/UX et design graphique', role: 'member', color: '#3b82f6' },
    { id: 4, name: 'Marketing', members: 12, description: 'Marketing et communication', role: 'member', color: '#a855f7' },
    { id: 5, name: 'Support', members: 15, description: 'Support client et assistance', role: 'admin', color: '#ef4444' },
  ])

  const [selectedTeam, setSelectedTeam] = useState(null)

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
          <Users style={{ width: '24px', height: '24px' }} />
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ background: '#16171a', borderBottom: '1px solid #32333a', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Users style={{ width: '24px', height: '24px', color: '#f97316' }} />
            <h2 style={{ color: '#f0efed', fontWeight: 600, fontSize: '20px' }}>Équipes</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button style={{ padding: '10px 16px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 14px rgba(249,115,22,0.35)' }}>
              <Plus style={{ width: '18px', height: '18px' }} />
              Nouvelle équipe
            </button>
            <button onClick={onClose} style={{ padding: '8px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }}>
              <X style={{ width: '24px', height: '24px' }} />
            </button>
          </div>
        </div>

        {/* Teams Grid */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
            {teams.map((team, index) => (
              <motion.div
                key={team.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedTeam(team)}
                style={{
                  background: '#1d1e22',
                  borderRadius: '16px',
                  padding: '24px',
                  border: '1px solid #32333a',
                  cursor: 'pointer',
                  transition: 'all 0.18s',
                  position: 'relative'
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = team.color}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = '#32333a'}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: `${team.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Users style={{ width: '28px', height: '28px', color: team.color }} />
                  </div>
                  {team.role === 'admin' && (
                    <div style={{ padding: '4px 8px', background: `${team.color}20`, borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Crown style={{ width: '12px', height: '12px', color: team.color }} />
                      <span style={{ fontSize: '11px', fontWeight: 600, color: team.color }}>Admin</span>
                    </div>
                  )}
                </div>
                <h3 style={{ color: '#f0efed', fontWeight: 600, fontSize: '18px', marginBottom: '8px' }}>{team.name}</h3>
                <p style={{ color: '#9a9894', fontSize: '14px', marginBottom: '16px', lineHeight: '1.5' }}>{team.description}</p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Users style={{ width: '16px', height: '16px', color: '#9a9894' }} />
                    <span style={{ fontSize: '13px', color: '#9a9894' }}>{team.members} membres</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button style={{ padding: '8px', background: 'transparent', border: '1px solid #32333a', borderRadius: '8px', color: '#9a9894', cursor: 'pointer' }} onClick={(e) => e.stopPropagation()}>
                      <Settings style={{ width: '16px', height: '16px' }} />
                    </button>
                    <button style={{ padding: '8px', background: 'transparent', border: '1px solid #32333a', borderRadius: '8px', color: '#9a9894', cursor: 'pointer' }} onClick={(e) => e.stopPropagation()}>
                      <UserPlus style={{ width: '16px', height: '16px' }} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Team Detail Panel */}
      {selectedTeam && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          style={{ width: '400px', background: '#16171a', borderLeft: '1px solid #32333a', display: 'flex', flexDirection: 'column' }}
        >
          <div style={{ padding: '24px', borderBottom: '1px solid #32333a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ color: '#f0efed', fontWeight: 600, fontSize: '18px' }}>{selectedTeam.name}</h3>
            <button onClick={() => setSelectedTeam(null)} style={{ padding: '8px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }}>
              <X style={{ width: '20px', height: '20px' }} />
            </button>
          </div>
          <div style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ color: '#f0efed', fontWeight: 600, fontSize: '14px', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Description</h4>
              <p style={{ color: '#9a9894', fontSize: '14px', lineHeight: '1.6' }}>{selectedTeam.description}</p>
            </div>
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ color: '#f0efed', fontWeight: 600, fontSize: '14px', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Membres ({selectedTeam.members})</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[...Array(Math.min(selectedTeam.members, 5))].map((_, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#1d1e22', borderRadius: '10px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '100px', background: `${selectedTeam.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f0efed', fontSize: '14px', fontWeight: 600 }}>
                      {String.fromCharCode(65 + i)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '14px', color: '#f0efed', fontWeight: 500 }}>Utilisateur {i + 1}</p>
                      <p style={{ fontSize: '12px', color: '#9a9894' }}>{i === 0 ? 'Administrateur' : 'Membre'}</p>
                    </div>
                  </div>
                ))}
                {selectedTeam.members > 5 && (
                  <button style={{ padding: '12px', background: 'transparent', border: '1px solid #32333a', borderRadius: '10px', color: '#9a9894', fontSize: '13px', cursor: 'pointer' }}>
                    Voir tous les membres
                  </button>
                )}
              </div>
            </div>
            <div>
              <h4 style={{ color: '#f0efed', fontWeight: 600, fontSize: '14px', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Actions</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button style={{ padding: '12px', background: 'transparent', border: '1px solid #32333a', borderRadius: '10px', color: '#f0efed', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.18s' }} onMouseEnter={(e) => e.currentTarget.style.borderColor = '#f97316'} onMouseLeave={(e) => e.currentTarget.style.borderColor = '#32333a'}>
                  <UserPlus style={{ width: '18px', height: '18px', color: '#9a9894' }} />
                  Inviter des membres
                </button>
                <button style={{ padding: '12px', background: 'transparent', border: '1px solid #32333a', borderRadius: '10px', color: '#f0efed', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.18s' }} onMouseEnter={(e) => e.currentTarget.style.borderColor = '#f97316'} onMouseLeave={(e) => e.currentTarget.style.borderColor = '#32333a'}>
                  <Settings style={{ width: '18px', height: '18px', color: '#9a9894' }} />
                  Paramètres de l'équipe
                </button>
                <button style={{ padding: '12px', background: 'transparent', border: '1px solid #32333a', borderRadius: '10px', color: '#f0efed', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.18s' }} onMouseEnter={(e) => e.currentTarget.style.borderColor = '#f97316'} onMouseLeave={(e) => e.currentTarget.style.borderColor = '#32333a'}>
                  <Star style={{ width: '18px', height: '18px', color: '#9a9894' }} />
                  Ajouter aux favoris
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}

export default TeamsPanel
