import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useLogin } from '../hooks/useAuth'
import { useAuthStore } from '../store/auth.store'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const loginMutation = useLogin()
  const navigate = useNavigate()
  const location = useLocation()
  const blockedUrl = location.state?.blockedUrl || ''

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await loginMutation.mutateAsync({ username, password })
      const user = useAuthStore.getState().user
      
      // Redirect based on role
      if (user?.role === 'ADMIN') {
        navigate('/admin', { state: { blockedUrl } })
      } else if (user?.role === 'TEACHER') {
        navigate('/teacher', { state: { blockedUrl } })
      } else {
        navigate('/dashboard', { state: { blockedUrl } })
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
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
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
          <h1 style={{ fontSize: '36px', fontWeight: 800, color: '#f0efed', letterSpacing: '-1px', marginBottom: '8px' }}>
            Edu<span style={{ color: '#f97316' }}>Net</span>
          </h1>
          <p style={{ fontSize: '15px', color: '#9a9894', fontWeight: 400 }}>
            Network Access Control System
          </p>
        </motion.div>

        {/* Form Card */}
        <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
          <div className="saas-form-card-head">
            <div className="saas-head-icon">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="10 17 15 12 10 7" />
                <line x1="15" y1="12" x2="3" y2="12" />
              </svg>
            </div>
            <div>
              <div className="saas-head-eyebrow">Connexion</div>
              <div className="saas-head-title">Accédez à votre compte</div>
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
                  placeholder="Entrez votre nom d'utilisateur"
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
                  placeholder="Entrez votre mot de passe"
                  required
                />
              </div>

              <div className="saas-btn-row">
                <button
                  type="submit"
                  className="saas-btn-primary"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? 'Connexion en cours...' : 'Se connecter'}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={{ width: '17px', height: '17px' }}>
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </div>
            </form>

            {/* Register Link */}
            <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '14px', color: '#9a9894' }}>
              Pas de compte?{' '}
              <Link to="/register" style={{ color: '#f97316', textDecoration: 'none', fontWeight: 600 }}>
                S'inscrire
              </Link>
            </div>

            {/* Admin Credentials */}
            <div style={{
              marginTop: '24px',
              paddingTop: '20px',
              borderTop: '1px solid #282930',
              textAlign: 'center',
              fontSize: '12px',
              color: '#55534f'
            }}>
              Identifiants admin: admin / admin123
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Login
