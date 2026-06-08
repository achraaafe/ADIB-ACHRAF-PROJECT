import React from 'react'
import { motion } from 'framer-motion'
import { Loader2, ChevronRight, ArrowRight, Download, Upload, Share2, Copy, Check } from 'lucide-react'

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  loading = false, 
  icon: Icon,
  iconPosition = 'left',
  className = '',
  fullWidth = false,
  disabled = false,
  ripple = true,
  ...props 
}) => {
  const getButtonStyle = () => {
    const baseStyle = {
      fontFamily: '"Outfit", sans-serif',
      fontWeight: 600,
      borderRadius: '12px',
      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      cursor: (loading || disabled) ? 'not-allowed' : 'pointer',
      opacity: (loading || disabled) ? 0.6 : 1,
      position: 'relative',
      overflow: 'hidden',
      width: fullWidth ? '100%' : 'auto'
    }
    
    const sizeStyles = {
      xs: { padding: '6px 12px', fontSize: '12px', height: '32px' },
      sm: { padding: '8px 16px', fontSize: '13px', height: '36px' },
      md: { padding: '10px 20px', fontSize: '14px', height: '40px' },
      lg: { padding: '12px 24px', fontSize: '15px', height: '44px' },
      xl: { padding: '14px 28px', fontSize: '16px', height: '48px' }
    }
    
    const variantStyles = {
      primary: {
        background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
        color: '#fff',
        border: 'none',
        boxShadow: '0 4px 14px rgba(249,115,22,0.35)',
        '&:hover': {
          boxShadow: '0 6px 20px rgba(249,115,22,0.45)',
          transform: 'translateY(-1px)'
        }
      },
      secondary: {
        background: 'rgba(29,30,34,0.8)',
        color: '#f0efed',
        border: '1px solid #32333a',
        backdropFilter: 'blur(10px)',
        '&:hover': {
          background: 'rgba(45,46,51,0.9)',
          borderColor: '#4a4b52'
        }
      },
      success: {
        background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
        color: '#fff',
        border: 'none',
        boxShadow: '0 4px 14px rgba(34,197,94,0.35)'
      },
      danger: {
        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
        color: '#fff',
        border: 'none',
        boxShadow: '0 4px 14px rgba(239,68,68,0.35)'
      },
      warning: {
        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        color: '#fff',
        border: 'none',
        boxShadow: '0 4px 14px rgba(245,158,11,0.35)'
      },
      info: {
        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
        color: '#fff',
        border: 'none',
        boxShadow: '0 4px 14px rgba(59,130,246,0.35)'
      },
      ghost: {
        background: 'transparent',
        color: '#9a9894',
        border: 'none',
        '&:hover': {
          background: 'rgba(255,255,255,0.05)',
          color: '#f0efed'
        }
      },
      outline: {
        background: 'transparent',
        color: '#f97316',
        border: '1px solid #f97316',
        '&:hover': {
          background: 'rgba(249,115,22,0.1)'
        }
      },
      glass: {
        background: 'rgba(255,255,255,0.05)',
        color: '#f0efed',
        border: '1px solid rgba(255,255,255,0.1)',
        backdropFilter: 'blur(10px)',
        '&:hover': {
          background: 'rgba(255,255,255,0.1)',
          borderColor: 'rgba(255,255,255,0.2)'
        }
      },
      neon: {
        background: 'transparent',
        color: '#00ff88',
        border: '2px solid #00ff88',
        boxShadow: '0 0 20px rgba(0,255,136,0.3)',
        textShadow: '0 0 10px rgba(0,255,136,0.5)',
        '&:hover': {
          boxShadow: '0 0 30px rgba(0,255,136,0.5)',
          textShadow: '0 0 15px rgba(0,255,136,0.7)'
        }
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
      whileHover={{ scale: (loading || disabled) ? 1 : 1.02 }}
      whileTap={{ scale: (loading || disabled) ? 1 : 0.98 }}
      style={getButtonStyle()}
      className={className}
      disabled={loading || disabled}
      {...props}
    >
      {ripple && !loading && !disabled && (
        <span className="absolute inset-0 overflow-hidden rounded-xl">
          <span className="absolute inset-0 bg-white/20 animate-pulse" />
        </span>
      )}
      
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      
      {Icon && !loading && iconPosition === 'left' && <Icon className="w-4 h-4" />}
      
      <span className="relative z-10">{children}</span>
      
      {Icon && !loading && iconPosition === 'right' && <Icon className="w-4 h-4" />}
    </motion.button>
  )
}

// Pre-configured button variants
export const PrimaryButton = (props) => <Button variant="primary" {...props} />
export const SecondaryButton = (props) => <Button variant="secondary" {...props} />
export const SuccessButton = (props) => <Button variant="success" {...props} />
export const DangerButton = (props) => <Button variant="danger" {...props} />
export const WarningButton = (props) => <Button variant="warning" {...props} />
export const InfoButton = (props) => <Button variant="info" {...props} />
export const GhostButton = (props) => <Button variant="ghost" {...props} />
export const OutlineButton = (props) => <Button variant="outline" {...props} />
export const GlassButton = (props) => <Button variant="glass" {...props} />
export const NeonButton = (props) => <Button variant="neon" {...props} />

// Action buttons with icons
export const DownloadButton = ({ children = 'Download', ...props }) => (
  <Button icon={Download} iconPosition="right" {...props}>
    {children}
  </Button>
)

export const UploadButton = ({ children = 'Upload', ...props }) => (
  <Button icon={Upload} iconPosition="right" {...props}>
    {children}
  </Button>
)

export const ShareButton = ({ children = 'Share', ...props }) => (
  <Button icon={Share2} iconPosition="right" variant="secondary" {...props}>
    {children}
  </Button>
)

export const CopyButton = ({ children = 'Copy', ...props }) => (
  <Button icon={Copy} iconPosition="right" variant="secondary" {...props}>
    {children}
  </Button>
)

export const ContinueButton = ({ children = 'Continue', ...props }) => (
  <Button icon={ChevronRight} iconPosition="right" {...props}>
    {children}
  </Button>
)

export const GetStartedButton = ({ children = 'Get Started', ...props }) => (
  <Button icon={ArrowRight} iconPosition="right" size="lg" {...props}>
    {children}
  </Button>
)

export const ConfirmButton = ({ children = 'Confirm', ...props }) => (
  <Button variant="success" icon={Check} iconPosition="right" {...props}>
    {children}
  </Button>
)

export default Button
