import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, BarChart3, LineChart, PieChart, Activity } from 'lucide-react'

const AnalyticsChart = ({ 
  type = 'line', 
  data, 
  title, 
  subtitle, 
  height = 300,
  showLegend = true,
  showTooltip = true,
  animated = true 
}) => {
  const [hoveredData, setHoveredData] = useState(null)

  const chartTypes = {
    line: LineChart,
    bar: BarChart3,
    pie: PieChart,
    activity: Activity
  }

  const ChartIcon = chartTypes[type] || LineChart

  const getChartColor = (index) => {
    const colors = [
      '#f97316', // orange
      '#22c55e', // green
      '#3b82f6', // blue
      '#8b5cf6', // purple
      '#06b6d4', // cyan
      '#f59e0b', // amber
      '#ef4444', // red
      '#ec4899'  // pink
    ]
    return colors[index % colors.length]
  }

  const renderLineChart = () => {
    if (!data || data.length === 0) return null

    const maxValue = Math.max(...data.map(d => d.value))
    const minValue = Math.min(...data.map(d => d.value))
    const range = maxValue - minValue

    const points = data.map((d, i) => {
      const x = (i / (data.length - 1)) * 100
      const y = 100 - ((d.value - minValue) / range) * 80 - 10
      return `${x},${y}`
    }).join(' ')

    const areaPoints = `0,100 ${points} 100,100`

    return (
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
        {/* Grid Lines */}
        {[0, 25, 50, 75, 100].map((y) => (
          <line
            key={y}
            x1="0"
            y1={y}
            x2="100"
            y2={y}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="0.5"
          />
        ))}

        {/* Area */}
        <polygon
          points={areaPoints}
          fill="url(#gradient)"
          opacity="0.3"
        />

        {/* Line */}
        <motion.polyline
          points={points}
          fill="none"
          stroke="#f97316"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, ease: 'easeInOut' }}
        />

        {/* Points */}
        {data.map((d, i) => {
          const x = (i / (data.length - 1)) * 100
          const y = 100 - ((d.value - minValue) / range) * 80 - 10
          
          return (
            <motion.circle
              key={i}
              cx={x}
              cy={y}
              r="2"
              fill="#f97316"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="cursor-pointer hover:r-3"
              onMouseEnter={() => setHoveredData(d)}
              onMouseLeave={() => setHoveredData(null)}
            />
          )
        })}

        {/* Gradient Definition */}
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    )
  }

  const renderBarChart = () => {
    if (!data || data.length === 0) return null

    const maxValue = Math.max(...data.map(d => d.value))
    const barWidth = 100 / data.length - 2

    return (
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
        {data.map((d, i) => {
          const height = (d.value / maxValue) * 80
          const x = (i / data.length) * 100 + 1
          const y = 100 - height - 10
          
          return (
            <motion.rect
              key={i}
              x={x}
              y={y}
              width={barWidth}
              height={height}
              fill={getChartColor(i)}
              rx="1"
              initial={{ height: 0, y: 90 }}
              animate={{ height, y }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="cursor-pointer hover:opacity-80"
              onMouseEnter={() => setHoveredData(d)}
              onMouseLeave={() => setHoveredData(null)}
            />
          )
        })}
      </svg>
    )
  }

  const renderPieChart = () => {
    if (!data || data.length === 0) return null

    const total = data.reduce((sum, d) => sum + d.value, 0)
    let currentAngle = 0

    const slices = data.map((d, i) => {
      const percentage = (d.value / total) * 100
      const angle = (percentage / 100) * 360
      const startAngle = currentAngle
      const endAngle = currentAngle + angle
      
      const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180)
      const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180)
      const x2 = 50 + 40 * Math.cos((endAngle * Math.PI) / 180)
      const y2 = 50 + 40 * Math.sin((endAngle * Math.PI) / 180)
      
      const largeArcFlag = angle > 180 ? 1 : 0
      
      currentAngle += angle
      
      return {
        path: `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2} Z`,
        color: getChartColor(i),
        data: d,
        percentage
      }
    })

    return (
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {slices.map((slice, i) => (
          <motion.path
            key={i}
            d={slice.path}
            fill={slice.color}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="cursor-pointer hover:opacity-80"
            onMouseEnter={() => setHoveredData({ ...slice.data, percentage: slice.percentage })}
            onMouseLeave={() => setHoveredData(null)}
          />
        ))}
      </svg>
    )
  }

  const renderChart = () => {
    switch (type) {
      case 'line':
        return renderLineChart()
      case 'bar':
        return renderBarChart()
      case 'pie':
        return renderPieChart()
      default:
        return renderLineChart()
    }
  }

  const calculateStats = () => {
    if (!data || data.length === 0) return null

    const values = data.map(d => d.value)
    const sum = values.reduce((a, b) => a + b, 0)
    const avg = sum / values.length
    const max = Math.max(...values)
    const min = Math.min(...values)
    const last = values[values.length - 1]
    const previous = values[values.length - 2] || last
    const trend = last > previous ? 'up' : last < previous ? 'down' : 'stable'
    const trendValue = previous !== 0 ? ((last - previous) / Math.abs(previous)) * 100 : 0

    return { sum, avg, max, min, trend, trendValue }
  }

  const stats = calculateStats()

  return (
    <div className="bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-2xl p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ChartIcon className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-white">{title}</h3>
          </div>
          {subtitle && <p className="text-sm text-gray-400">{subtitle}</p>}
        </div>
        
        {stats && (
          <div className="flex items-center gap-2">
            {stats.trend === 'up' ? (
              <TrendingUp className="w-4 h-4 text-green-400" />
            ) : stats.trend === 'down' ? (
              <TrendingDown className="w-4 h-4 text-red-400" />
            ) : null}
            <span className={`text-sm font-semibold ${
              stats.trend === 'up' ? 'text-green-400' :
              stats.trend === 'down' ? 'text-red-400' :
              'text-gray-400'
            }`}>
              {stats.trendValue > 0 ? '+' : ''}{stats.trendValue.toFixed(1)}%
            </span>
          </div>
        )}
      </div>

      {/* Chart */}
      <div style={{ height: `${height}px` }} className="relative">
        {renderChart()}
        
        {/* Tooltip */}
        {showTooltip && hoveredData && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-0 right-0 bg-gray-900/95 backdrop-blur-lg border border-gray-700 rounded-lg p-3 text-xs"
          >
            <div className="text-white font-semibold">{hoveredData.label}</div>
            <div className="text-gray-300">Value: {hoveredData.value.toLocaleString()}</div>
            {hoveredData.percentage && (
              <div className="text-gray-300">Percentage: {hoveredData.percentage.toFixed(1)}%</div>
            )}
          </motion.div>
        )}
      </div>

      {/* Legend */}
      {showLegend && data && (
        <div className="mt-4 flex flex-wrap gap-3">
          {data.map((d, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: getChartColor(i) }}
              />
              <span className="text-xs text-gray-400">{d.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      {stats && (
        <div className="mt-4 grid grid-cols-4 gap-4 pt-4 border-t border-gray-700">
          <div>
            <div className="text-xs text-gray-400">Total</div>
            <div className="text-sm font-semibold text-white">{stats.sum.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs text-gray-400">Average</div>
            <div className="text-sm font-semibold text-white">{stats.avg.toFixed(1)}</div>
          </div>
          <div>
            <div className="text-xs text-gray-400">Max</div>
            <div className="text-sm font-semibold text-white">{stats.max.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs text-gray-400">Min</div>
            <div className="text-sm font-semibold text-white">{stats.min.toLocaleString()}</div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AnalyticsChart
