/**
 * GlassCard Component - Updated to SaaS Design System
 * Modern card component for EDUNET Enterprise
 */

import React from 'react';
import { motion } from 'framer-motion';

const GlassCard = ({
  children,
  className = '',
  hover = true,
  glow = false,
  gradientBorder = false,
  shimmer = false,
  ...props
}) => {
  const getCardStyle = () => {
    const baseStyle = {
      borderRadius: '22px',
      border: '1px solid',
      backdropFilter: 'blur(20px)',
      background: 'rgba(29,30,34,0.80)',
      borderColor: 'rgba(50,51,58,0.50)',
      boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)'
    }
    
    if (glow) {
      baseStyle.boxShadow = '0 25px 50px -12px rgba(249,115,22,0.20)'
    }
    
    if (gradientBorder) {
      baseStyle.borderColor = 'rgba(249,115,22,0.30)'
    }
    
    if (shimmer) {
      baseStyle.background = 'linear-gradient(135deg, rgba(29,30,34,0.80), rgba(43,44,50,0.80))'
    }
    
    return baseStyle
  }

  return (
    <motion.div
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
  );
};

export default GlassCard;
