/**
 * GlassButton Component - Updated to SaaS Design System
 * Modern button component for EDUNET Enterprise
 */

import React from 'react';
import { motion } from 'framer-motion';

const GlassButton = ({
  children,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon: Icon,
  className = '',
  onClick,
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
      cursor: disabled || loading ? 'not-allowed' : 'pointer',
      opacity: disabled || loading ? 0.5 : 1
    }
    
    const sizeStyles = {
      small: { padding: '8px 16px', fontSize: '13px' },
      medium: { padding: '10px 20px', fontSize: '14px' },
      large: { padding: '12px 24px', fontSize: '15px' }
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
      warning: {
        background: '#eab308',
        color: '#fff',
        border: 'none',
        boxShadow: '0 4px 14px rgba(234,179,8,0.35)'
      },
      error: {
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
      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      style={getButtonStyle()}
      onClick={onClick}
      disabled={disabled || loading}
      className={className}
      {...props}
    >
      {loading ? (
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <svg className="animate-spin" style={{ height: '20px', width: '20px' }} viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          Chargement...
        </span>
      ) : (
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          {Icon && <Icon style={{ width: '20px', height: '20px' }} />}
          {children}
        </span>
      )}
    </motion.button>
  );
};

export default GlassButton;
