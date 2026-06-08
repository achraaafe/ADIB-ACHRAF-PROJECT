import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Server, Router, Wifi, Shield, Database, Globe, Lock, AlertTriangle } from 'lucide-react'

const NetworkTopology = ({ nodes, connections, onNodeClick, onConnectionClick }) => {
  const [selectedNode, setSelectedNode] = useState(null)
  const [hoveredNode, setHoveredNode] = useState(null)
  const svgRef = useRef(null)
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 })

  useEffect(() => {
    const updateDimensions = () => {
      if (svgRef.current) {
        setDimensions({
          width: svgRef.current.clientWidth,
          height: svgRef.current.clientHeight
        })
      }
    }

    updateDimensions()
    window.addEventListener('resize', updateDimensions)
    return () => window.removeEventListener('resize', updateDimensions)
  }, [])

  const getNodeIcon = (type) => {
    const icons = {
      server: Server,
      router: Router,
      wifi: Wifi,
      firewall: Shield,
      database: Database,
      gateway: Globe,
      secure: Lock,
      warning: AlertTriangle
    }
    return icons[type] || Server
  }

  const getNodeColor = (type, status) => {
    const colors = {
      server: status === 'online' ? '#22c55e' : status === 'offline' ? '#ef4444' : '#f59e0b',
      router: status === 'online' ? '#3b82f6' : status === 'offline' ? '#ef4444' : '#f59e0b',
      wifi: status === 'online' ? '#8b5cf6' : status === 'offline' ? '#ef4444' : '#f59e0b',
      firewall: status === 'online' ? '#f97316' : status === 'offline' ? '#ef4444' : '#f59e0b',
      database: status === 'online' ? '#06b6d4' : status === 'offline' ? '#ef4444' : '#f59e0b',
      gateway: status === 'online' ? '#10b981' : status === 'offline' ? '#ef4444' : '#f59e0b',
      secure: status === 'online' ? '#6366f1' : status === 'offline' ? '#ef4444' : '#f59e0b',
      warning: status === 'online' ? '#f59e0b' : status === 'offline' ? '#ef4444' : '#f59e0b'
    }
    return colors[type] || colors.server
  }

  const getConnectionColor = (status) => {
    return status === 'active' ? '#22c55e' : status === 'inactive' ? '#ef4444' : '#f59e0b'
  }

  const handleNodeClick = (node) => {
    setSelectedNode(node)
    if (onNodeClick) onNodeClick(node)
  }

  return (
    <div className="relative w-full h-full bg-gray-900 rounded-2xl overflow-hidden">
      {/* Grid Background */}
      <div className="absolute inset-0 opacity-10">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Network Visualization */}
      <svg
        ref={svgRef}
        className="relative w-full h-full"
        viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
      >
        {/* Connections */}
        {connections.map((connection, index) => (
          <g key={`connection-${index}`}>
            <motion.line
              x1={connection.from.x}
              y1={connection.from.y}
              x2={connection.to.x}
              y2={connection.to.y}
              stroke={getConnectionColor(connection.status)}
              strokeWidth={2}
              strokeDasharray={connection.status === 'active' ? '0' : '5,5'}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, delay: index * 0.1 }}
              className="cursor-pointer hover:stroke-opacity-80"
              onClick={() => onConnectionClick && onConnectionClick(connection)}
            />
            
            {/* Connection Label */}
            <text
              x={(connection.from.x + connection.to.x) / 2}
              y={(connection.from.y + connection.to.y) / 2 - 10}
              fill="white"
              fontSize="12"
              textAnchor="middle"
              className="pointer-events-none opacity-70"
            >
              {connection.bandwidth}
            </text>
          </g>
        ))}

        {/* Nodes */}
        {nodes.map((node, index) => {
          const Icon = getNodeIcon(node.type)
          const color = getNodeColor(node.type, node.status)
          
          return (
            <g key={`node-${index}`}>
              {/* Node Glow */}
              {node.status === 'online' && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={35}
                  fill={color}
                  opacity={0.2}
                  className="animate-pulse"
                />
              )}

              {/* Node Circle */}
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={28}
                fill={color}
                stroke={selectedNode?.id === node.id ? 'white' : color}
                strokeWidth={selectedNode?.id === node.id ? 3 : 2}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1, type: 'spring', stiffness: 200 }}
                className="cursor-pointer hover:scale-110 transition-transform"
                onClick={() => handleNodeClick(node)}
                onMouseEnter={() => setHoveredNode(node)}
                onMouseLeave={() => setHoveredNode(null)}
              />

              {/* Node Icon */}
              <foreignObject
                x={node.x - 14}
                y={node.y - 14}
                width={28}
                height={28}
              >
                <div className="w-full h-full flex items-center justify-center">
                  <Icon size={18} className="text-white" />
                </div>
              </foreignObject>

              {/* Node Label */}
              <text
                x={node.x}
                y={node.y + 45}
                fill="white"
                fontSize="12"
                textAnchor="middle"
                className="pointer-events-none"
              >
                {node.name}
              </text>
            </g>
          )
        })}
      </svg>

      {/* Node Details Panel */}
      {selectedNode && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          className="absolute top-4 right-4 w-80 bg-gray-800/95 backdrop-blur-lg border border-gray-700 rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">{selectedNode.name}</h3>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-400">Type</span>
              <span className="text-white capitalize">{selectedNode.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Status</span>
              <span className={`${
                selectedNode.status === 'online' ? 'text-green-400' :
                selectedNode.status === 'offline' ? 'text-red-400' :
                'text-yellow-400'
              } capitalize`}>
                {selectedNode.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">IP Address</span>
              <span className="text-white">{selectedNode.ip || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Uptime</span>
              <span className="text-white">{selectedNode.uptime || 'N/A'}</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-gray-800/95 backdrop-blur-lg border border-gray-700 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-white mb-3">Legend</h4>
        <div className="space-y-2">
          {[
            { type: 'server', label: 'Server', color: '#22c55e' },
            { type: 'router', label: 'Router', color: '#3b82f6' },
            { type: 'firewall', label: 'Firewall', color: '#f97316' },
            { type: 'database', label: 'Database', color: '#06b6d4' }
          ].map((item) => (
            <div key={item.type} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-xs text-gray-300">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default NetworkTopology
