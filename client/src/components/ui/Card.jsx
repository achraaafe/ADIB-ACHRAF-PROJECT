import { motion } from 'framer-motion'

const Card = ({ 
  children, 
  variant = 'default',
  hover = true,
  className = '',
  ...props 
}) => {
  const getCardStyle = () => {
    const baseStyle = {
      borderRadius: '22px',
      border: '1px solid',
      backdropFilter: 'blur(20px)'
    }
    
    const variantStyles = {
      default: {
        background: 'rgba(29,30,34,0.80)',
        borderColor: 'rgba(50,51,58,0.50)',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
      },
      primary: {
        background: 'linear-gradient(135deg, rgba(249,115,22,0.10), rgba(156,152,148,0.10))',
        borderColor: 'rgba(249,115,22,0.20)',
        boxShadow: '0 25px 50px -12px rgba(249,115,22,0.10)'
      },
      success: {
        background: 'linear-gradient(135deg, rgba(34,197,94,0.10), rgba(16,185,129,0.10))',
        borderColor: 'rgba(34,197,94,0.20)',
        boxShadow: '0 25px 50px -12px rgba(34,197,94,0.10)'
      },
      danger: {
        background: 'linear-gradient(135deg, rgba(239,68,68,0.10), rgba(220,38,38,0.10))',
        borderColor: 'rgba(239,68,68,0.20)',
        boxShadow: '0 25px 50px -12px rgba(239,68,68,0.10)'
      }
    }
    
    return {
      ...baseStyle,
      ...variantStyles[variant]
    }
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={hover ? {
        scale: 1.02,
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        borderColor: 'rgba(255, 255, 255, 0.3)',
      } : {}}
      transition={{ duration: 0.3 }}
      style={getCardStyle()}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export default Card
