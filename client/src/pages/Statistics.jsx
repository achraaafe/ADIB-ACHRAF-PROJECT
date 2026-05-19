import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import axios from 'axios'
import { Users, FileText, CheckCircle, Clock, Globe, TrendingUp, Calendar } from 'lucide-react'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import AnimatedProgressBar from '../components/animations/AnimatedProgressBar'
import AnimatedChart from '../components/animations/AnimatedChart'

function Statistics() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStatistics()
  }, [])

  const fetchStatistics = async () => {
    try {
      console.log('Fetching statistics...')
      const response = await axios.get('/api/admin/statistics')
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
      <div className="glass-card p-8">
        <h2 className="text-2xl font-bold mb-6">Statistics</h2>
        <p className="text-gray-400">Loading statistics...</p>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="glass-card p-8">
        <h2 className="text-2xl font-bold mb-6">Statistics</h2>
        <p className="text-gray-400">No statistics data available</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'primary' },
          { label: 'Total Requests', value: stats.totalRequests, icon: FileText, color: 'accent' },
          { label: 'Approval Rate', value: stats.approvalRate, suffix: '%', icon: CheckCircle, color: 'success' },
          { label: 'Active Sessions', value: stats.activeSessions, icon: Clock, color: 'warning' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <stat.icon className={`w-8 h-8 text-${stat.color}`} />
                <Badge variant={stat.color} size="sm">Overview</Badge>
              </div>
              <span className={`text-4xl font-bold text-${stat.color}`}>
                {stat.value}{stat.suffix || ''}
              </span>
              <div className="text-gray-400 mt-2">{stat.label}</div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Request Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="p-8">
          <h3 className="text-xl font-bold mb-4">Request Status</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Pending', value: stats.pendingRequests, color: 'warning' },
              { label: 'Approved', value: stats.approvedRequests, color: 'success' },
              { label: 'Rejected', value: stats.rejectedRequests, color: 'danger' },
            ].map((status, index) => (
              <motion.div
                key={status.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className={`glass rounded-lg p-4 border border-${status.color}/30`}
              >
                <span className={`text-2xl font-bold text-${status.color}`}>
                  {status.value}
                </span>
                <div className="text-gray-400 text-sm">{status.label}</div>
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
        </Card>
      </motion.div>

      {/* Top Websites */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <Card className="p-8">
          <h3 className="text-xl font-bold mb-4">Top Websites</h3>
          <div className="space-y-3">
            {Object.entries(stats.topWebsites)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(([url, count], index) => (
                <motion.div
                  key={url}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + index * 0.1 }}
                  className="flex justify-between items-center glass rounded-lg p-3"
                >
                  <div className="flex items-center gap-3">
                    <Globe className="w-5 h-5 text-primary" />
                    <span className="text-gray-300">{url}</span>
                  </div>
                  <Badge variant="primary">
                    <span className="font-bold">{count} requests</span>
                  </Badge>
                </motion.div>
              ))}
          </div>
        </Card>
      </motion.div>

      {/* Requests Per Day */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.4 }}
      >
        <Card className="p-8">
          <h3 className="text-xl font-bold mb-4">Requests Per Day (Last 7 Days)</h3>
          <AnimatedChart
            data={Object.entries(stats.requestsPerDay).map(([date, count]) => ({
              label: date.split('-').slice(1).join('/'),
              value: count
            }))}
            type="bar"
            color="accent"
            height="h-48"
          />
        </Card>
      </motion.div>

      {/* Average Duration */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.8 }}
      >
        <Card className="p-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold mb-2">Average Request Duration</h3>
              <p className="text-gray-400">Mean duration of all approved requests</p>
            </div>
            <div className="flex items-center gap-4">
              <TrendingUp className="w-12 h-12 text-secondary" />
              <span className="text-4xl font-bold text-secondary">
                {stats.avgDuration} minutes
              </span>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

export default Statistics
