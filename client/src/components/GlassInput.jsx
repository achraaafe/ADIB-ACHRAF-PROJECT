/**
 * GlassInput Component - Updated to SaaS Design System
 * Modern input component for EDUNET Enterprise
 */

import React from 'react';
import { motion } from 'framer-motion';

const GlassInput = ({
  type = 'text',
  placeholder = '',
  value = '',
  onChange,
  icon: Icon,
  error = false,
  disabled = false,
  className = '',
  ...props
}) => {
  const getInputStyle = () => {
    const baseStyle = {
      width: '100%',
      fontFamily: '"Outfit", sans-serif',
      fontSize: '14px',
      color: '#f0efed',
      background: '#16171a',
      border: '1px solid',
      borderRadius: '8px',
      padding: '12px 16px',
      transition: 'all 0.18s',
      outline: 'none',
      borderColor: error ? '#ef4444' : '#32333a',
      opacity: disabled ? 0.5 : 1,
      cursor: disabled ? 'not-allowed' : 'text'
    }
    
    if (Icon) {
      baseStyle.paddingLeft = '48px'
    }
    
    return baseStyle
  }

  return (
    <div className={className}>
      <div style={{ position: 'relative' }}>
        {Icon && (
          <div style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9a9894' }}>
            <Icon style={{ width: '20px', height: '20px' }} />
          </div>
        )}
        <motion.input
          whileFocus={{ scale: 1.01 }}
          type={type}
          style={getInputStyle()}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          {...props}
        />
      </div>
      {error && (
        <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '4px' }}>{error}</p>
      )}
    </div>
  );
};

export default GlassInput;
