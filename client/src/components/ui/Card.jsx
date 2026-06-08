import React from 'react'
import { motion } from 'framer-motion'

const Card = ({ 
  children, 
  variant = 'default',
  hover = true,
  className = '',
  onClick,
  gradient = false,
  glow = false,
  ...props 
}) => {
  const getCardStyle = () => {
    const baseStyle = {
      borderRadius: '24px',
      border: '1px solid',
      backdropFilter: 'blur(20px)',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      cursor: onClick ? 'pointer' : 'default'
    }
    
    const variantStyles = {
      default: {
        background: 'rgba(29,30,34,0.80)',
        borderColor: 'rgba(50,51,58,0.50)',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
      },
      primary: {
        background: gradient 
          ? 'linear-gradient(135deg, rgba(249,115,22,0.15), rgba(234,88,12,0.05))'
          : 'rgba(249,115,22,0.10)',
        borderColor: 'rgba(249,115,22,0.30)',
        boxShadow: glow 
          ? '0 25px 50px -12px rgba(249,115,22,0.20), 0 0 30px rgba(249,115,22,0.15)'
          : '0 25px 50px -12px rgba(249,115,22,0.10)'
      },
      success: {
        background: gradient
          ? 'linear-gradient(135deg, rgba(34,197,94,0.15), rgba(22,163,74,0.05))'
          : 'rgba(34,197,94,0.10)',
        borderColor: 'rgba(34,197,94,0.30)',
        boxShadow: glow
          ? '0 25px 50px -12px rgba(34,197,94,0.20), 0 0 30px rgba(34,197,94,0.15)'
          : '0 25px 50px -12px rgba(34,197,94,0.10)'
      },
      danger: {
        background: gradient
          ? 'linear-gradient(135deg, rgba(239,68,68,0.15), rgba(220,38,38,0.05))'
          : 'rgba(239,68,68,0.10)',
        borderColor: 'rgba(239,68,68,0.30)',
        boxShadow: glow
          ? '0 25px 50px -12px rgba(239,68,68,0.20), 0 0 30px rgba(239,68,68,0.15)'
          : '0 25px 50px -12px rgba(239,68,68,0.10)'
      },
      warning: {
        background: gradient
          ? 'linear-gradient(135deg, rgba(245,158,11,0.15), rgba(217,119,6,0.05))'
          : 'rgba(245,158,11,0.10)',
        borderColor: 'rgba(245,158,11,0.30)',
        boxShadow: glow
          ? '0 25px 50px -12px rgba(245,158,11,0.20), 0 0 30px rgba(245,158,11,0.15)'
          : '0 25px 50px -12px rgba(245,158,11,0.10)'
      },
      info: {
        background: gradient
          ? 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(37,99,235,0.05))'
          : 'rgba(59,130,246,0.10)',
        borderColor: 'rgba(59,130,246,0.30)',
        boxShadow: glow
          ? '0 25px 50px -12px rgba(59,130,246,0.20), 0 0 30px rgba(59,130,246,0.15)'
          : '0 25px 50px -12px rgba(59,130,246,0.10)'
      },
      glass: {
        background: 'rgba(255,255,255,0.05)',
        borderColor: 'rgba(255,255,255,0.10)',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)'
      },
      neon: {
        background: 'rgba(0,255,136,0.05)',
        borderColor: 'rgba(0,255,136,0.30)',
        boxShadow: glow
          ? '0 25px 50px -12px rgba(0,255,136,0.20), 0 0 40px rgba(0,255,136,0.20)'
          : '0 25px 50px -12px rgba(0,255,136,0.10)'
      },
      cyber: {
        background: 'linear-gradient(135deg, rgba(0,212,255,0.10), rgba(255,0,255,0.10))',
        borderColor: 'rgba(0,212,255,0.30)',
        boxShadow: glow
          ? '0 25px 50px -12px rgba(0,212,255,0.20), 0 0 40px rgba(255,0,255,0.20)'
          : '0 25px 50px -12px rgba(0,212,255,0.10)'
      },
      solid: {
        background: 'rgba(29,30,34,0.95)',
        borderColor: 'rgba(50,51,58,0.80)',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.6)'
      },
      elevated: {
        background: 'rgba(29,30,34,0.90)',
        borderColor: 'rgba(50,51,58,0.60)',
        boxShadow: '0 35px 60px -15px rgba(0,0,0,0.7)'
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
        boxShadow: variant === 'neon' 
          ? '0 35px 60px -15px rgba(0,255,136,0.30), 0 0 50px rgba(0,255,136,0.30)'
          : variant === 'cyber'
          ? '0 35px 60px -15px rgba(0,212,255,0.30), 0 0 50px rgba(255,0,255,0.30)'
          : '0 35px 60px -15px rgba(0,0,0,0.6)',
        borderColor: variant === 'glass' 
          ? 'rgba(255,255,255,0.20)'
          : variant === 'neon'
          ? 'rgba(0,255,136,0.50)'
          : variant === 'cyber'
          ? 'rgba(0,212,255,0.50)'
          : 'rgba(255,255,255,0.3)',
      } : {}}
      whileTap={onClick ? { scale: 0.98 } : {}}
      transition={{ duration: 0.3 }}
      style={getCardStyle()}
      className={className}
      onClick={onClick}
      {...props}
    >
      {children}
    </motion.div>
  )
}

// Pre-configured card variants
export const DefaultCard = (props) => <Card variant="default" {...props} />
export const PrimaryCard = (props) => <Card variant="primary" {...props} />
export const SuccessCard = (props) => <Card variant="success" {...props} />
export const DangerCard = (props) => <Card variant="danger" {...props} />
export const WarningCard = (props) => <Card variant="warning" {...props} />
export const InfoCard = (props) => <Card variant="info" {...props} />
export const GlassCard = (props) => <Card variant="glass" {...props} />
export const NeonCard = (props) => <Card variant="neon" glow={true} {...props} />
export const CyberCard = (props) => <Card variant="cyber" glow={true} {...props} />
export const SolidCard = (props) => <Card variant="solid" {...props} />
export const ElevatedCard = (props) => <Card variant="elevated" {...props} />

// Interactive card with click handler
export const InteractiveCard = ({ children, onClick, ...props }) => (
  <Card hover={true} onClick={onClick} {...props}>
    {children}
  </Card>
)

// Gradient card
export const GradientCard = ({ children, variant = 'primary', ...props }) => (
  <Card variant={variant} gradient={true} {...props}>
    {children}
  </Card>
)

// Glowing card
export const GlowingCard = ({ children, variant = 'primary', ...props }) => (
  <Card variant={variant} glow={true} {...props}>
    {children}
  </Card>
)

export default Card
