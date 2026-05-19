import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

const AnimatedChart = ({ 
  data, 
  type = 'bar', 
  color = 'primary',
  height = 'h-64',
  className = ''
}) => {
  const [chartData, setChartData] = useState([])

  useEffect(() => {
    setChartData(data)
  }, [data])

  const maxValue = Math.max(...data.map(d => d.value), 1)

  if (type === 'bar') {
    return (
      <div className={`w-full ${height} ${className}`}>
        <div className="flex items-end justify-between h-full gap-2">
          {chartData.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ height: 0, opacity: 0 }}
              animate={{ 
                height: `${(item.value / maxValue) * 100}%`, 
                opacity: 1 
              }}
              transition={{ 
                duration: 0.8, 
                delay: index * 0.1,
                ease: 'easeOut'
              }}
              className="flex-1 flex flex-col items-center gap-2"
            >
              <div className="w-full bg-gradient-to-t from-${color}-600 to-${color}-400 rounded-t-lg relative overflow-hidden">
                <motion.div
                  animate={{
                    y: ['-100%', '0%'],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className="absolute inset-0 bg-gradient-to-b from-transparent via-white/10 to-transparent"
                />
              </div>
              <span className="text-xs text-gray-400 text-center truncate w-full">
                {item.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    )
  }

  if (type === 'line') {
    return (
      <div className={`w-full ${height} ${className}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <motion.path
            d={`M 0 ${100 - (chartData[0]?.value / maxValue) * 100} ${chartData.map((item, index) => 
              `L ${(index / (chartData.length - 1)) * 100} ${100 - (item.value / maxValue) * 100}`
            ).join(' ')}`}
            fill="none"
            stroke={`url(#gradient-${color})`}
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
          />
          <defs>
            <linearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={`var(--color-${color}-500)`} />
              <stop offset="100%" stopColor={`var(--color-${color}-400)`} />
            </linearGradient>
          </defs>
        </svg>
      </div>
    )
  }

  return null
}

export default AnimatedChart
