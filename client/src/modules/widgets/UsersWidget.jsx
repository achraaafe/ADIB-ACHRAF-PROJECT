import { motion } from 'framer-motion'
import { Users, UserPlus, TrendingUp, Activity } from 'lucide-react'

export const UsersWidget = ({ data, isLoading }) => {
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
          <div className="p-3 bg-purple-500/20 rounded-xl">
            <Users className="w-6 h-6 text-purple-400" />
          </div>
          <h3 className="text-lg font-semibold">Users Overview</h3>
        </div>
        <div className="text-purple-400 text-sm">
          +{data?.newUsersToday || 0} today
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-gray-400" />
            <span className="text-gray-400 text-sm">Total Users</span>
          </div>
          <p className="text-2xl font-bold">{data?.totalUsers || 0}</p>
        </div>

        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-4 h-4 text-gray-400" />
            <span className="text-gray-400 text-sm">Online Now</span>
          </div>
          <p className="text-2xl font-bold">{data?.onlineUsers || 0}</p>
        </div>

        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <UserPlus className="w-4 h-4 text-gray-400" />
            <span className="text-gray-400 text-sm">New This Week</span>
          </div>
          <p className="text-2xl font-bold">{data?.newUsersWeek || 0}</p>
        </div>

        <div className="bg-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-gray-400" />
            <span className="text-gray-400 text-sm">Growth Rate</span>
          </div>
          <p className="text-2xl font-bold">{data?.growthRate || '0%'}</p>
        </div>
      </div>
    </motion.div>
  )
}
