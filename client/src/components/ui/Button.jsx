import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  loading = false, 
  icon: Icon,
  className = '',
  ...props 
}) => {
  const getButtonStyle = () => {
    const baseStyle = {
      fontFamily: '"Outfit", sans-serif',
      fontWeight: 600,
      borderRadius: '8px',
      transition: 'all 0.18s',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      cursor: loading ? 'not-allowed' : 'pointer',
      opacity: loading ? 0.5 : 1
    }
    
    const sizeStyles = {
      sm: { padding: '8px 16px', fontSize: '13px' },
      md: { padding: '10px 20px', fontSize: '14px' },
      lg: { padding: '12px 24px', fontSize: '15px' }
    }
    
    const variantStyles = {
      primary: {
        background: '#f97316',
        color: '#fff',
        border: 'none',
        boxShadow: '0 4px 14px rgba(249,115,22,0.35)'
      },
      secondary: {
        background: '#1d1e22',
        color: '#9a9894',
        border: '1px solid #32333a'
      },
      success: {
        background: '#22c55e',
        color: '#fff',
        border: 'none',
        boxShadow: '0 4px 14px rgba(34,197,94,0.35)'
      },
      danger: {
        background: '#ef4444',
        color: '#fff',
        border: 'none',
        boxShadow: '0 4px 14px rgba(239,68,68,0.35)'
      },
      ghost: {
        background: 'transparent',
        color: '#9a9894',
        border: 'none'
      }
    }
    
    return {
      ...baseStyle,
      ...sizeStyles[size],
      ...variantStyles[variant]
    }
  }
  
  return (
    <motion.button
      whileHover={{ scale: loading ? 1 : 1.02 }}
      whileTap={{ scale: loading ? 1 : 0.98 }}
      style={getButtonStyle()}
      className={className}
      disabled={loading}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {Icon && !loading && <Icon className="w-4 h-4" />}
      {children}
    </motion.button>
  )
}

export default Button
