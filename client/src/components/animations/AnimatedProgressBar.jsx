import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

const AnimatedProgressBar = ({ 
  value, 
  max = 100, 
  color = 'primary', 
  height = 'h-2',
  showLabel = true,
  className = ''
}) => {
  const [progress, setProgress] = useState(0)
  const percentage = Math.min((value / max) * 100, 100)

  useEffect(() => {
    setProgress(percentage)
  }, [percentage])

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-400">Progress</span>
          <span className="text-sm font-bold text-${color}">{percentage.toFixed(0)}%</span>
        </div>
      )}
      <div className={`w-full bg-gray-700/50 rounded-full overflow-hidden ${height}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className={`h-full bg-gradient-to-r from-${color}-500 to-${color}-400 rounded-full relative overflow-hidden`}
        >
          <motion.div
            animate={{
              x: ['-100%', '100%'],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
        </motion.div>
      </div>
    </div>
  )
}

export default AnimatedProgressBar
