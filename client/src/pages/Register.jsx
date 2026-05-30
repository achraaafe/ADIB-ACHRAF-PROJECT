import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import { useRegister } from '../hooks/useAuth'

function Register() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const registerMutation = useRegister()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await registerMutation.mutateAsync({ username, email, password })
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0e0f11', fontFamily: '"Outfit", sans-serif' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ width: '100%', maxWidth: '480px', padding: '20px' }}
      >
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{ textAlign: 'center', marginBottom: '40px' }}
        >
          <div style={{
            width: '64px',
            height: '64px',
            background: '#f97316',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            boxShadow: '0 4px 14px rgba(249,115,22,0.35)'
          }}>
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '32px', height: '32px', stroke: '#fff' }}>
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="8.5" cy="7" r="4" />
              <line x1="20" y1="8" x2="20" y2="14" />
              <line x1="23" y1="11" x2="17" y2="11" />
            </svg>
          </div>
          <h1 style={{ fontSize: '36px', fontWeight: 800, color: '#f0efed', letterSpacing: '-1px', marginBottom: '8px' }}>
            Edu<span style={{ color: '#f97316' }}>Net</span>
          </h1>
          <p style={{ fontSize: '15px', color: '#9a9894', fontWeight: 400 }}>
            Créez votre compte
          </p>
        </motion.div>

        {/* Form Card */}
        <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
          <div className="saas-form-card-head">
            <div className="saas-head-icon">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="8.5" cy="7" r="4" />
                <line x1="20" y1="8" x2="20" y2="14" />
                <line x1="23" y1="11" x2="17" y2="11" />
              </svg>
            </div>
            <div>
              <div className="saas-head-eyebrow">Inscription</div>
              <div className="saas-head-title">Rejoignez EduNet</div>
            </div>
          </div>

          <div className="saas-form-body">
            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  background: 'rgba(239,68,68,0.10)',
                  border: '1px solid rgba(239,68,68,0.2)',
                  color: '#ef4444',
                  padding: '12px 16px',
                  borderRadius: '11px',
                  marginBottom: '20px',
                  fontSize: '14px'
                }}
              >
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="saas-fld">
                <label>
                  Nom d'utilisateur
                  <span className="saas-required">*</span>
                </label>
                <input
                  type="text"
                  className="saas-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choisissez un nom d'utilisateur"
                  required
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Entrez votre email"
                  required
                />
              </div>

              <div className="saas-fld">
                <label>
                  Mot de passe
                  <span className="saas-required">*</span>
                </label>
                <input
                  type="password"
                  className="saas-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Créez un mot de passe"
                  required
                />
              </div>

              <div className="saas-btn-row">
                <button
                  type="submit"
                  className="saas-btn-primary"
                  disabled={registerMutation.isPending}
                >
                  {registerMutation.isPending ? 'Création en cours...' : 'Créer un compte'}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={{ width: '17px', height: '17px' }}>
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </div>
            </form>

            {/* Login Link */}
            <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '14px', color: '#9a9894' }}>
              Déjà un compte?{' '}
              <Link to="/login" style={{ color: '#f97316', textDecoration: 'none', fontWeight: 600 }}>
                Se connecter
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Register
