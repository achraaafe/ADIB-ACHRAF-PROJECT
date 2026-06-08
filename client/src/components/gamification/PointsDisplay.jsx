import React from 'react'
import { motion } from 'framer-motion'
import { Star, Zap, Flame, Award } from 'lucide-react'

const PointsDisplay = ({ 
  points, 
  level, 
  xp, 
  maxXp, 
  showProgress = true,
  size = 'md',
  animated = true 
}) => {
  const sizes = {
    sm: { points: 'text-2xl', icon: 'w-4 h-4' },
    md: { points: 'text-3xl', icon: 'w-5 h-5' },
    lg: { points: 'text-4xl', icon: 'w-6 h-6' },
    xl: { points: 'text-5xl', icon: 'w-7 h-7' }
  }

  const currentSize = sizes[size]
  const progress = maxXp > 0 ? (xp / maxXp) * 100 : 0

  return (
    <div className="flex items-center gap-4">
      {/* Points */}
      <div className="flex items-center gap-2">
        <motion.div
          animate={animated ? { rotate: 360 } : {}}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <Star className={`${currentSize.icon} text-yellow-400`} />
        </motion.div>
        <span className={`${currentSize.points} font-bold text-white`}>
          {points.toLocaleString()}
        </span>
      </div>

      {/* Level */}
      {level && (
        <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/20 to-primary/10 rounded-xl border border-primary/30">
          <Award className={`${currentSize.icon} text-primary`} />
          <span className="text-white font-semibold">Level {level}</span>
        </div>
      )}

      {/* XP Progress */}
      {showProgress && maxXp > 0 && (
        <div className="flex-1 max-w-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-400">XP</span>
            <span className="text-xs text-white font-semibold">{xp.toLocaleString()} / {maxXp.toLocaleString()}</span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="h-full bg-gradient-to-r from-primary to-primary-dark rounded-full"
            />
          </div>
        </div>
      )}

      {/* Streak */}
      {animated && (
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="flex items-center gap-2 px-3 py-1 bg-orange-500/20 rounded-lg border border-orange-500/30"
        >
          <Flame className="w-4 h-4 text-orange-400" />
          <span className="text-orange-400 font-bold text-sm">Streak</span>
        </motion.div>
      )}
    </div>
  )
}

export default PointsDisplay
