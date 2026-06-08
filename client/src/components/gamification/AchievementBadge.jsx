import React from 'react'
import { motion } from 'framer-motion'
import { Trophy, Star, Lock, Check } from 'lucide-react'

const AchievementBadge = ({ 
  achievement, 
  unlocked = false, 
  progress = 0, 
  showProgress = false,
  size = 'md',
  onClick 
}) => {
  const sizes = {
    sm: { width: 48, height: 48, iconSize: 20 },
    md: { width: 64, height: 64, iconSize: 28 },
    lg: { width: 80, height: 80, iconSize: 36 },
    xl: { width: 96, height: 96, iconSize: 44 }
  }

  const currentSize = sizes[size]

  const rarityColors = {
    common: 'from-gray-500 to-gray-600',
    uncommon: 'from-green-500 to-green-600',
    rare: 'from-blue-500 to-blue-600',
    epic: 'from-purple-500 to-purple-600',
    legendary: 'from-yellow-500 to-orange-500'
  }

  const rarityGlow = {
    common: 'shadow-gray-500/30',
    uncommon: 'shadow-green-500/30',
    rare: 'shadow-blue-500/30',
    epic: 'shadow-purple-500/30',
    legendary: 'shadow-yellow-500/50'
  }

  return (
    <motion.div
      whileHover={onClick ? { scale: 1.05 } : {}}
      whileTap={onClick ? { scale: 0.95 } : {}}
      onClick={onClick}
      className="relative"
      style={{ width: currentSize.width, height: currentSize.height }}
    >
      {/* Badge Background */}
      <div
        className={`absolute inset-0 rounded-full bg-gradient-to-br ${
          unlocked 
            ? rarityColors[achievement.rarity] || rarityColors.common
            : 'from-gray-700 to-gray-800'
        } ${unlocked ? rarityGlow[achievement.rarity] : ''} transition-all`}
        style={{
          boxShadow: unlocked 
            ? `0 0 30px ${rarityGlow[achievement.rarity]?.replace('shadow-', 'rgba(').replace('/30', ', 0.3)') || 'rgba(0,0,0,0.3)'}`
            : 'none'
        }}
      />

      {/* Badge Icon */}
      <div className="absolute inset-0 flex items-center justify-center">
        {unlocked ? (
          <achievement.icon 
            size={currentSize.iconSize} 
            className="text-white drop-shadow-lg" 
          />
        ) : (
          <Lock 
            size={currentSize.iconSize} 
            className="text-gray-500" 
          />
        )}
      </div>

      {/* Progress Ring */}
      {showProgress && !unlocked && (
        <svg 
          className="absolute inset-0 transform -rotate-90"
          viewBox="0 0 100 100"
        >
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="8"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="rgba(255,255,255,0.3)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${progress * 2.83} 283`}
            className="transition-all duration-500"
          />
        </svg>
      )}

      {/* Unlocked Indicator */}
      {unlocked && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg"
        >
          <Check size={14} className="text-white" />
        </motion.div>
      )}

      {/* Tooltip */}
      {onClick && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          {achievement.name}
        </div>
      )}
    </motion.div>
  )
}

export default AchievementBadge
