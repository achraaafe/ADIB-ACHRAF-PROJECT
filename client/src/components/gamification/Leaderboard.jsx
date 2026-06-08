import React from 'react'
import { motion } from 'framer-motion'
import { Trophy, Medal, Crown, TrendingUp, Award } from 'lucide-react'

const Leaderboard = ({ users, currentUserRank, showRank = true, showTrend = true }) => {
  const getRankIcon = (rank) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-400" />
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-300" />
    if (rank === 3) return <Medal className="w-6 h-6 text-amber-600" />
    return <span className="w-6 h-6 flex items-center justify-center text-gray-400 font-bold">#{rank}</span>
  }

  const getRankColor = (rank) => {
    if (rank === 1) return 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/30'
    if (rank === 2) return 'from-gray-400/20 to-gray-500/20 border-gray-400/30'
    if (rank === 3) return 'from-amber-600/20 to-amber-700/20 border-amber-600/30'
    return 'from-gray-700/20 to-gray-800/20 border-gray-700/30'
  }

  const getTrendIcon = (trend) => {
    if (trend > 0) return <TrendingUp className="w-4 h-4 text-green-400" />
    if (trend < 0) return <TrendingUp className="w-4 h-4 text-red-400 rotate-180" />
    return null
  }

  return (
    <div className="space-y-4">
      {/* Top 3 Podium */}
      {users.length >= 3 && (
        <div className="flex items-end justify-center gap-4 mb-8">
          {users.slice(0, 3).map((user, index) => {
            const rank = index + 1
            const heights = ['h-32', 'h-40', 'h-36']
            const colors = ['from-gray-400 to-gray-500', 'from-yellow-400 to-yellow-500', 'from-amber-600 to-amber-700']
            
            return (
              <motion.div
                key={user.id}
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                className="flex flex-col items-center"
              >
                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${colors[index]} flex items-center justify-center mb-2 shadow-lg`}>
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <span className="text-white font-bold text-xl">{user.name[0]}</span>
                  )}
                </div>
                <div className={`w-24 ${heights[index]} bg-gradient-to-t ${colors[index]} rounded-t-lg flex items-center justify-center relative`}>
                  <div className="absolute -top-8">
                    {getRankIcon(rank)}
                  </div>
                  <div className="text-white font-bold text-lg">{user.points}</div>
                </div>
                <div className="mt-2 text-center">
                  <div className="text-white font-semibold text-sm">{user.name}</div>
                  <div className="text-gray-400 text-xs">{user.level}</div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Full Leaderboard */}
      <div className="space-y-2">
        {users.map((user, index) => {
          const rank = index + 1
          const isCurrentUser = user.id === currentUserRank?.id
          
          return (
            <motion.div
              key={user.id}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: index * 0.05 }}
              className={`flex items-center gap-4 p-4 rounded-xl border ${
                isCurrentUser 
                  ? 'bg-primary/10 border-primary/30' 
                  : `bg-gradient-to-r ${getRankColor(rank)}`
              } backdrop-blur-sm`}
            >
              {/* Rank */}
              {showRank && (
                <div className="w-8 flex justify-center">
                  {getRankIcon(rank)}
                </div>
              )}

              {/* Avatar */}
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center flex-shrink-0">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span className="text-white font-bold">{user.name[0]}</span>
                )}
              </div>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-white font-semibold truncate">{user.name}</h4>
                  {isCurrentUser && (
                    <span className="text-xs px-2 py-0.5 bg-primary text-white rounded-full">You</span>
                  )}
                </div>
                <div className="text-gray-400 text-sm">{user.level}</div>
              </div>

              {/* Trend */}
              {showTrend && user.trend !== undefined && (
                <div className="flex items-center gap-1">
                  {getTrendIcon(user.trend)}
                  <span className={`text-sm font-semibold ${user.trend > 0 ? 'text-green-400' : user.trend < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                    {user.trend > 0 ? '+' : ''}{user.trend}
                  </span>
                </div>
              )}

              {/* Points */}
              <div className="text-right">
                <div className="text-white font-bold text-lg">{user.points.toLocaleString()}</div>
                <div className="text-gray-400 text-xs">points</div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export default Leaderboard
