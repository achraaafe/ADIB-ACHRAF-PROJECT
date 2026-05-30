import { useState } from 'react'
import { motion } from 'framer-motion'
import { Settings, X, User, Bell, Shield, Palette, Globe, Lock, Monitor, Moon, Sun, ChevronRight, ToggleLeft, ToggleRight } from 'lucide-react'

function SettingsPanel({ onClose }) {
  const [activeTab, setActiveTab] = useState('profile')
  const [darkMode, setDarkMode] = useState(true)
  const [notifications, setNotifications] = useState(true)
  const [soundEnabled, setSoundEnabled] = useState(true)

  const tabs = [
    { id: 'profile', icon: User, label: 'Profil' },
    { id: 'notifications', icon: Bell, label: 'Notifications' },
    { id: 'privacy', icon: Shield, label: 'Confidentialité' },
    { id: 'appearance', icon: Palette, label: 'Apparence' },
    { id: 'language', icon: Globe, label: 'Langue' },
  ]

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
          <Settings style={{ width: '24px', height: '24px' }} />
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ background: '#16171a', borderBottom: '1px solid #32333a', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Settings style={{ width: '24px', height: '24px', color: '#f97316' }} />
            <h2 style={{ color: '#f0efed', fontWeight: 600, fontSize: '20px' }}>Paramètres</h2>
          </div>
          <button onClick={onClose} style={{ padding: '8px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }}>
            <X style={{ width: '24px', height: '24px' }} />
          </button>
        </div>

        {/* Settings Layout */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Settings Tabs */}
          <div style={{ width: '280px', background: '#16171a', borderRight: '1px solid #32333a', padding: '20px 0' }}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  width: '100%',
                  padding: '12px 20px',
                  background: activeTab === tab.id ? 'rgba(249,115,22,0.10)' : 'transparent',
                  border: activeTab === tab.id ? '1px solid rgba(249,115,22,0.30)' : '1px solid transparent',
                  color: activeTab === tab.id ? '#f97316' : '#9a9894',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  transition: 'all 0.18s',
                  textAlign: 'left'
                }}
              >
                <tab.icon style={{ width: '18px', height: '18px' }} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Settings Content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
            {activeTab === 'profile' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '24px', background: '#1d1e22', borderRadius: '16px', border: '1px solid #32333a' }}>
                  <div style={{ width: '80px', height: '80px', borderRadius: '100px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '32px', fontWeight: 600 }}>
                    JD
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ color: '#f0efed', fontWeight: 600, fontSize: '20px', marginBottom: '4px' }}>Jean Dupont</h3>
                    <p style={{ color: '#9a9894', fontSize: '14px' }}>jean.dupont@email.com</p>
                  </div>
                  <button style={{ padding: '10px 20px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
                    Modifier
                  </button>
                </div>

                <div style={{ background: '#1d1e22', borderRadius: '16px', padding: '24px', border: '1px solid #32333a' }}>
                  <h4 style={{ color: '#f0efed', fontWeight: 600, fontSize: '16px', marginBottom: '20px' }}>Informations personnelles</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', color: '#9a9894', fontSize: '13px', marginBottom: '8px' }}>Nom d'utilisateur</label>
                      <input type="text" defaultValue="Jean Dupont" style={{ width: '100%', background: '#0e0f11', padding: '12px 16px', borderRadius: '10px', fontSize: '14px', color: '#f0efed', border: '1px solid #32333a', outline: 'none' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', color: '#9a9894', fontSize: '13px', marginBottom: '8px' }}>Email</label>
                      <input type="email" defaultValue="jean.dupont@email.com" style={{ width: '100%', background: '#0e0f11', padding: '12px 16px', borderRadius: '10px', fontSize: '14px', color: '#f0efed', border: '1px solid #32333a', outline: 'none' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', color: '#9a9894', fontSize: '13px', marginBottom: '8px' }}>Bio</label>
                      <textarea defaultValue="Développeur passionné" rows={3} style={{ width: '100%', background: '#0e0f11', padding: '12px 16px', borderRadius: '10px', fontSize: '14px', color: '#f0efed', border: '1px solid #32333a', outline: 'none', resize: 'none' }} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'notifications' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div style={{ padding: '16px', background: '#1d1e22', borderRadius: '12px', border: '1px solid #32333a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Bell style={{ width: '20px', height: '20px', color: '#f97316' }} />
                    <div>
                      <p style={{ color: '#f0efed', fontSize: '14px', fontWeight: 500 }}>Notifications push</p>
                      <p style={{ color: '#9a9894', fontSize: '12px' }}>Recevoir des notifications sur votre appareil</p>
                    </div>
                  </div>
                  <button onClick={() => setNotifications(!notifications)} style={{ padding: '8px', background: 'transparent', border: 'none', cursor: 'pointer' }}>
                    {notifications ? <ToggleRight style={{ width: '48px', height: '24px', color: '#f97316' }} /> : <ToggleLeft style={{ width: '48px', height: '24px', color: '#9a9894' }} />}
                  </button>
                </div>

                <div style={{ padding: '16px', background: '#1d1e22', borderRadius: '12px', border: '1px solid #32333a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Monitor style={{ width: '20px', height: '20px', color: '#f97316' }} />
                    <div>
                      <p style={{ color: '#f0efed', fontSize: '14px', fontWeight: 500 }}>Notifications sonores</p>
                      <p style={{ color: '#9a9894', fontSize: '12px' }}>Jouer un son pour les nouvelles notifications</p>
                    </div>
                  </div>
                  <button onClick={() => setSoundEnabled(!soundEnabled)} style={{ padding: '8px', background: 'transparent', border: 'none', cursor: 'pointer' }}>
                    {soundEnabled ? <ToggleRight style={{ width: '48px', height: '24px', color: '#f97316' }} /> : <ToggleLeft style={{ width: '48px', height: '24px', color: '#9a9894' }} />}
                  </button>
                </div>

                <div style={{ padding: '16px', background: '#1d1e22', borderRadius: '12px', border: '1px solid #32333a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <MessageSquare style={{ width: '20px', height: '20px', color: '#f97316' }} />
                    <div>
                      <p style={{ color: '#f0efed', fontSize: '14px', fontWeight: 500 }}>Notifications de messages</p>
                      <p style={{ color: '#9a9894', fontSize: '12px' }}>Recevoir des notifications pour les nouveaux messages</p>
                    </div>
                  </div>
                  <button style={{ padding: '8px', background: 'transparent', border: 'none', cursor: 'pointer' }}>
                    <ToggleRight style={{ width: '48px', height: '24px', color: '#f97316' }} />
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'privacy' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div style={{ padding: '16px', background: '#1d1e22', borderRadius: '12px', border: '1px solid #32333a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Lock style={{ width: '20px', height: '20px', color: '#f97316' }} />
                    <div>
                      <p style={{ color: '#f0efed', fontSize: '14px', fontWeight: 500 }}>Modifier le mot de passe</p>
                      <p style={{ color: '#9a9894', fontSize: '12px' }}>Changer votre mot de passe actuel</p>
                    </div>
                  </div>
                  <ChevronRight style={{ width: '20px', height: '20px', color: '#9a9894' }} />
                </div>

                <div style={{ padding: '16px', background: '#1d1e22', borderRadius: '12px', border: '1px solid #32333a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Shield style={{ width: '20px', height: '20px', color: '#f97316' }} />
                    <div>
                      <p style={{ color: '#f0efed', fontSize: '14px', fontWeight: 500 }}>Authentification à deux facteurs</p>
                      <p style={{ color: '#9a9894', fontSize: '12px' }}>Ajouter une couche de sécurité supplémentaire</p>
                    </div>
                  </div>
                  <ChevronRight style={{ width: '20px', height: '20px', color: '#9a9894' }} />
                </div>

                <div style={{ padding: '16px', background: '#1d1e22', borderRadius: '12px', border: '1px solid #32333a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Globe style={{ width: '20px', height: '20px', color: '#f97316' }} />
                    <div>
                      <p style={{ color: '#f0efed', fontSize: '14px', fontWeight: 500 }}>Sessions actives</p>
                      <p style={{ color: '#9a9894', fontSize: '12px' }}>Gérer vos sessions connectées</p>
                    </div>
                  </div>
                  <ChevronRight style={{ width: '20px', height: '20px', color: '#9a9894' }} />
                </div>
              </motion.div>
            )}

            {activeTab === 'appearance' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div style={{ padding: '16px', background: '#1d1e22', borderRadius: '12px', border: '1px solid #32333a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {darkMode ? <Moon style={{ width: '20px', height: '20px', color: '#f97316' }} /> : <Sun style={{ width: '20px', height: '20px', color: '#f97316' }} />}
                    <div>
                      <p style={{ color: '#f0efed', fontSize: '14px', fontWeight: 500 }}>Mode sombre</p>
                      <p style={{ color: '#9a9894', fontSize: '12px' }}>{darkMode ? 'Le mode sombre est activé' : 'Le mode clair est activé'}</p>
                    </div>
                  </div>
                  <button onClick={() => setDarkMode(!darkMode)} style={{ padding: '8px', background: 'transparent', border: 'none', cursor: 'pointer' }}>
                    {darkMode ? <ToggleRight style={{ width: '48px', height: '24px', color: '#f97316' }} /> : <ToggleLeft style={{ width: '48px', height: '24px', color: '#9a9894' }} />}
                  </button>
                </div>

                <div style={{ padding: '16px', background: '#1d1e22', borderRadius: '12px', border: '1px solid #32333a' }}>
                  <p style={{ color: '#f0efed', fontSize: '14px', fontWeight: 500, marginBottom: '12px' }}>Couleur d'accentuation</p>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    {['#f97316', '#22c55e', '#3b82f6', '#a855f7', '#ef4444'].map((color) => (
                      <button
                        key={color}
                        onClick={() => {}}
                        style={{ width: '40px', height: '40px', borderRadius: '100px', background: color, border: color === '#f97316' ? '3px solid #fff' : '3px solid transparent', cursor: 'pointer', transition: 'all 0.18s' }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'language' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div style={{ padding: '16px', background: '#1d1e22', borderRadius: '12px', border: '1px solid #32333a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Globe style={{ width: '20px', height: '20px', color: '#f97316' }} />
                    <div>
                      <p style={{ color: '#f0efed', fontSize: '14px', fontWeight: 500 }}>Français</p>
                      <p style={{ color: '#9a9894', fontSize: '12px' }}>Langue actuelle</p>
                    </div>
                  </div>
                  <div style={{ padding: '6px 12px', background: 'rgba(249,115,22,0.20)', borderRadius: '100px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#f97316' }}>Actif</span>
                  </div>
                </div>

                <div style={{ padding: '16px', background: '#1d1e22', borderRadius: '12px', border: '1px solid #32333a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Globe style={{ width: '20px', height: '20px', color: '#9a9894' }} />
                    <div>
                      <p style={{ color: '#f0efed', fontSize: '14px', fontWeight: 500 }}>English</p>
                      <p style={{ color: '#9a9894', fontSize: '12px' }}>English language</p>
                    </div>
                  </div>
                  <ChevronRight style={{ width: '20px', height: '20px', color: '#9a9894' }} />
                </div>

                <div style={{ padding: '16px', background: '#1d1e22', borderRadius: '12px', border: '1px solid #32333a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Globe style={{ width: '20px', height: '20px', color: '#9a9894' }} />
                    <div>
                      <p style={{ color: '#f0efed', fontSize: '14px', fontWeight: 500 }}>العربية</p>
                      <p style={{ color: '#9a9894', fontSize: '12px' }}>Arabic language</p>
                    </div>
                  </div>
                  <ChevronRight style={{ width: '20px', height: '20px', color: '#9a9894' }} />
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default SettingsPanel
