import { motion } from 'framer-motion'

const Badge = ({ 
  children, 
  variant = 'default',
  size = 'md',
  className = ''
}) => {
  const getBadgeStyle = () => {
    const baseStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      borderRadius: '100px',
      border: '1px solid',
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      fontSize: '11px'
    }
    
    const sizeStyles = {
      sm: { padding: '4px 8px', fontSize: '10px' },
      md: { padding: '6px 12px', fontSize: '11px' },
      lg: { padding: '8px 16px', fontSize: '12px' }
    }
    
    const variantStyles = {
      default: {
        background: 'rgba(255,255,255,0.10)',
        color: '#fff',
        borderColor: 'rgba(255,255,255,0.20)'
      },
      primary: {
        background: 'rgba(249,115,22,0.20)',
        color: '#f97316',
        borderColor: 'rgba(249,115,22,0.30)'
      },
      secondary: {
        background: 'rgba(156,152,148,0.20)',
        color: '#9a9894',
        borderColor: 'rgba(156,152,148,0.30)'
      },
      success: {
        background: 'rgba(34,197,94,0.20)',
        color: '#22c55e',
        borderColor: 'rgba(34,197,94,0.30)'
      },
      warning: {
        background: 'rgba(234,179,8,0.20)',
        color: '#eab308',
        borderColor: 'rgba(234,179,8,0.30)'
      },
      danger: {
        background: 'rgba(239,68,68,0.20)',
        color: '#ef4444',
        borderColor: 'rgba(239,68,68,0.30)'
      }
    }
    
    return {
      ...baseStyle,
      ...sizeStyles[size],
      ...variantStyles[variant]
    }
  }
  
  return (
    <motion.span
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      style={getBadgeStyle()}
      className={className}
    >
      {children}
    </motion.span>
  )
}

export default Badge
