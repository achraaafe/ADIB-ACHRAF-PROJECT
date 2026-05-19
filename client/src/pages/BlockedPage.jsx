import { Link, useSearchParams } from 'react-router-dom'

function BlockedPage() {
  const [searchParams] = useSearchParams()
  const blockedUrl = searchParams.get('url') || 'Unknown website'

  return (
    <div className="min-h-screen flex items-center justify-center bg-darker relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 via-transparent to-orange-500/10"></div>
      <div className="absolute top-20 left-20 w-72 h-72 bg-red-500/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-72 h-72 bg-orange-500/20 rounded-full blur-3xl"></div>

      <div className="glass-card w-full max-w-2xl text-center relative z-10">
        <div className="mb-8">
          <div className="text-6xl mb-4">🚫</div>
          <h1 className="text-4xl font-bold text-red-400 mb-4">Access Blocked</h1>
          <p className="text-gray-300 text-lg">
            Access to <span className="text-white font-semibold">{blockedUrl}</span> has been blocked by network policy.
          </p>
        </div>

        <div className="bg-white/5 rounded-xl p-6 mb-8">
          <p className="text-gray-400 mb-4">
            To request access to this website, please log in to EDUNET and submit an access request.
          </p>
          <Link 
            to="/login" 
            state={{ blockedUrl }}
            className="btn-primary inline-block"
          >
            Request Access
          </Link>
        </div>

        <div className="text-sm text-gray-500">
          <p>EDUNET Network Access Control System</p>
        </div>
      </div>
    </div>
  )
}

export default BlockedPage
