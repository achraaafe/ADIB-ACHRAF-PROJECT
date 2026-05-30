import { Link, useSearchParams } from 'react-router-dom'

function BlockedPage() {
  const [searchParams] = useSearchParams()
  const blockedUrl = searchParams.get('url') || 'Unknown website'

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0e0f11', fontFamily: '"Outfit", sans-serif', position: 'relative', overflow: 'hidden' }}>
      {/* Background effects */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom right, rgba(239,68,68,0.10), transparent, rgba(249,115,22,0.10))' }}></div>
      
      <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none', maxWidth: '600px', width: '100%', margin: '20px', position: 'relative', zIndex: 10 }}>
        <div className="saas-form-card-head" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>🚫</div>
          <div className="saas-head-eyebrow" style={{ color: '#ef4444' }}>Accès bloqué</div>
          <div className="saas-head-title">Accès refusé</div>
        </div>

        <div className="saas-form-body" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '15px', color: '#9a9894', marginBottom: '24px' }}>
            L'accès à <span style={{ color: '#f0efed', fontWeight: 600 }}>{blockedUrl}</span> a été bloqué par la politique réseau.
          </p>

          <div style={{
            background: '#16171a',
            borderRadius: '11px',
            padding: '20px',
            marginBottom: '24px'
          }}>
            <p style={{ fontSize: '14px', color: '#9a9894', marginBottom: '16px' }}>
              Pour demander l'accès à ce site web, veuillez vous connecter à EduNet et soumettre une demande d'accès.
            </p>
            <Link 
              to="/request-access" 
              state={{ blockedUrl }}
              className="saas-btn-primary"
              style={{ display: 'inline-block', textDecoration: 'none' }}
            >
              Demander l'accès
            </Link>
          </div>

          <div style={{ fontSize: '12px', color: '#55534f' }}>
            <p>Système de contrôle d'accès réseau EduNet</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BlockedPage
