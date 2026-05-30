import { motion } from 'framer-motion'
import { Activity, Globe, Clock, TrendingUp } from 'lucide-react'
import { Card } from '../../components/ui/Card'

export const NetworkWidget = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass rounded-2xl p-6 border border-white/10"
      >
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-white/10 rounded w-1/3" />
          <div className="h-16 bg-white/5 rounded-lg" />
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="glass rounded-2xl p-6 border border-white/10 card-hover"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-500/20 rounded-xl">
            <Activity className="w-6 h-6 text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold">Network Status</h3>
        </div>
        <div className="flex items-center gap-2 text-green-400 text-sm">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          Online
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Globe className="w-4 h-4 text-gray-400" />
            <span className="text-gray-400 text-sm">Active Sessions</span>
          </div>
          <p className="text-2xl font-bold">{data?.activeSessions || 0}</p>
        </div>

        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-gray-400 text-sm">Avg Duration</span>
          </div>
          <p className="text-2xl font-bold">{data?.avgDuration || '0m'}</p>
        </div>

        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-gray-400" />
            <span className="text-gray-400 text-sm">Requests Today</span>
          </div>
          <p className="text-2xl font-bold">{data?.requestsToday || 0}</p>
        </div>

        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-4 h-4 text-gray-400" />
            <span className="text-gray-400 text-sm">Bandwidth</span>
          </div>
          <p className="text-2xl font-bold">{data?.bandwidth || '0 GB'}</p>
        </div>
      </div>
    </motion.div>
  )
}
