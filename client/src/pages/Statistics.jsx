import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import api from '../utils/axios'
import { Users, FileText, CheckCircle, Clock, Globe, TrendingUp, Calendar, Shield, GraduationCap } from 'lucide-react'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import AnimatedProgressBar from '../components/animations/AnimatedProgressBar'
import AnimatedChart from '../components/animations/AnimatedChart'
import { useAllUsers } from '../hooks/useUsers'
import { useAllClasses } from '../hooks/useClasses'
import { useAllPolicies } from '../hooks/usePolicies'
import { useAllEnrollments } from '../hooks/useEnrollments'

function Statistics() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const { data: users = [] } = useAllUsers()
  const { data: classes = [] } = useAllClasses()
  const { data: policies = [] } = useAllPolicies()
  const { data: enrollments = [] } = useAllEnrollments()

  useEffect(() => {
    fetchStatistics()
  }, [])

  const fetchStatistics = async () => {
    try {
      console.log('Fetching statistics...')
      const response = await api.get('/admin/statistics')
      console.log('Statistics data:', response.data)
      setStats(response.data)
      setLoading(false)
    } catch (err) {
      console.error('Error fetching statistics:', err)
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
        <div className="saas-form-body">
          <div style={{ textAlign: 'center', padding: '40px', color: '#9a9894' }}>
            Chargement des statistiques...
          </div>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
        <div className="saas-form-body">
          <div style={{ textAlign: 'center', padding: '40px', color: '#9a9894' }}>
            Aucune donnée statistique disponible
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Overview Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        {[
          { label: 'Total utilisateurs', value: stats.totalUsers, icon: Users, color: '#f97316' },
          { label: 'Total demandes', value: stats.totalRequests, icon: FileText, color: '#3b82f6' },
          { label: 'Taux d\'approbation', value: stats.approvalRate, suffix: '%', icon: CheckCircle, color: '#22c55e' },
          { label: 'Sessions actives', value: stats.activeSessions, icon: Clock, color: '#eab308' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            style={{
              background: '#1d1e22',
              border: '1px solid #32333a',
              borderRadius: '11px',
              padding: '20px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <stat.icon style={{ width: '24px', height: '24px', color: stat.color }} />
              <span style={{
                padding: '4px 8px',
                borderRadius: '100px',
                fontSize: '10px',
                fontWeight: 600,
                background: 'rgba(249,115,22,0.10)',
                color: '#f97316'
              }}>
                Vue d'ensemble
              </span>
            </div>
            <span style={{ fontSize: '32px', fontWeight: 700, color: stat.color }}>
              {stat.value}{stat.suffix || ''}
            </span>
            <div style={{ color: '#9a9894', marginTop: '8px', fontSize: '13px' }}>{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Request Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
          <div className="saas-form-card-head">
            <div className="saas-head-icon">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <div>
              <div className="saas-head-eyebrow">Demandes</div>
              <div className="saas-head-title">Statut des demandes</div>
            </div>
          </div>

          <div className="saas-form-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
              {[
                { label: 'En attente', value: stats.pendingRequests, color: '#eab308' },
                { label: 'Approuvées', value: stats.approvedRequests, color: '#22c55e' },
                { label: 'Rejetées', value: stats.rejectedRequests, color: '#ef4444' },
              ].map((status, index) => (
                <motion.div
                  key={status.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  style={{
                    background: '#16171a',
                    border: `1px solid ${status.color}30`,
                    borderRadius: '8px',
                    padding: '16px'
                  }}
                >
                  <span style={{ fontSize: '24px', fontWeight: 700, color: status.color }}>
                    {status.value}
                  </span>
                  <div style={{ color: '#9a9894', fontSize: '13px', marginTop: '4px' }}>{status.label}</div>
                  <AnimatedProgressBar
                    value={status.value}
                    max={stats.totalRequests}
                    color={status.color}
                    height="h-1"
                    showLabel={false}
                    className="mt-2"
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Top Websites */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
          <div className="saas-form-card-head">
            <div className="saas-head-icon">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </div>
            <div>
              <div className="saas-head-eyebrow">Sites web</div>
              <div className="saas-head-title">Sites les plus demandés</div>
            </div>
          </div>

          <div className="saas-form-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Object.entries(stats.topWebsites)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([url, count], index) => (
                  <motion.div
                    key={url}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.9 + index * 0.1 }}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: '#1d1e22',
                      border: '1px solid #32333a',
                      borderRadius: '8px',
                      padding: '12px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Globe style={{ width: '20px', height: '20px', color: '#f97316' }} />
                      <span style={{ color: '#f0efed', fontSize: '14px' }}>{url}</span>
                    </div>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '100px',
                      fontSize: '11px',
                      fontWeight: 600,
                      background: 'rgba(249,115,22,0.20)',
                      color: '#f97316'
                    }}>
                      {count} demandes
                    </span>
                  </motion.div>
                ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Requests Per Day */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.4 }}
      >
        <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
          <div className="saas-form-card-head">
            <div className="saas-head-icon">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <div>
              <div className="saas-head-eyebrow">Activité</div>
              <div className="saas-head-title">Demandes par jour (7 derniers jours)</div>
            </div>
          </div>

          <div className="saas-form-body">
            <AnimatedChart
              data={Object.entries(stats.requestsPerDay).map(([date, count]) => ({
                label: date.split('-').slice(1).join('/'),
                value: count
              }))}
              type="bar"
              color="accent"
              height="h-48"
            />
          </div>
        </div>
      </motion.div>

      {/* Average Duration */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.8 }}
      >
        <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
          <div className="saas-form-card-head">
            <div className="saas-head-icon">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <div>
              <div className="saas-head-eyebrow">Durée moyenne</div>
              <div className="saas-head-title">Durée moyenne des demandes</div>
            </div>
          </div>

          <div className="saas-form-body">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ color: '#9a9894', fontSize: '13px', marginBottom: '8px' }}>
                  Durée moyenne de toutes les demandes approuvées
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <TrendingUp style={{ width: '48px', height: '48px', color: '#f97316' }} />
                <span style={{ fontSize: '36px', fontWeight: 700, color: '#f97316' }}>
                  {stats.avgDuration} min
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Statistics
