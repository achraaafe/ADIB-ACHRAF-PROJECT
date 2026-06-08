import React from 'react'
import { motion } from 'framer-motion'

const Skeleton = ({ className = '', variant = 'default', width, height, rounded = 'lg' }) => {
  const variants = {
    default: 'bg-white/10',
    primary: 'bg-primary/20',
    secondary: 'bg-secondary/20',
    accent: 'bg-accent/20',
    success: 'bg-success/20',
    warning: 'bg-warning/20',
    error: 'bg-error/20',
  }
  
  const roundedStyles = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full',
  }
  
  return (
    <motion.div
      animate={{
        opacity: [0.5, 1, 0.5],
        backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={`${variants[variant]} ${roundedStyles[rounded]} ${className}`}
      style={{
        width: width || '100%',
        height: height || 'auto',
        backgroundSize: '200% 200%',
        backgroundImage: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
      }}
    />
  )
}

// Skeleton variants for common patterns
export const CardSkeleton = () => (
  <div className="space-y-4">
    <Skeleton width="100%" height={200} rounded="lg" />
    <div className="space-y-2">
      <Skeleton width="60%" height={24} rounded="md" />
      <Skeleton width="40%" height={16} rounded="md" />
    </div>
  </div>
)

export const ListSkeleton = ({ count = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="flex items-center space-x-4">
        <Skeleton width={40} height={40} rounded="full" />
        <div className="flex-1 space-y-2">
          <Skeleton width="70%" height={16} rounded="md" />
          <Skeleton width="50%" height={12} rounded="md" />
        </div>
      </div>
    ))}
  </div>
)

export const TableSkeleton = ({ rows = 5, columns = 4 }) => (
  <div className="space-y-3">
    <div className="flex space-x-4">
      {Array.from({ length: columns }).map((_, i) => (
        <Skeleton key={i} width="20%" height={16} rounded="md" />
      ))}
    </div>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex space-x-4">
        {Array.from({ length: columns }).map((_, j) => (
          <Skeleton key={j} width="20%" height={12} rounded="md" />
        ))}
      </div>
    ))}
  </div>
)

export const ProfileSkeleton = () => (
  <div className="space-y-6">
    <div className="flex items-center space-x-4">
      <Skeleton width={80} height={80} rounded="full" />
      <div className="flex-1 space-y-2">
        <Skeleton width="40%" height={24} rounded="md" />
        <Skeleton width="30%" height={16} rounded="md" />
      </div>
    </div>
    <div className="space-y-3">
      <Skeleton width="100%" height={40} rounded="md" />
      <Skeleton width="100%" height={40} rounded="md" />
      <Skeleton width="100%" height={40} rounded="md" />
    </div>
  </div>
)

export const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-3">
          <Skeleton width="40%" height={20} rounded="md" />
          <Skeleton width="100%" height={100} rounded="lg" />
        </div>
      ))}
    </div>
    <div className="space-y-3">
      <Skeleton width="30%" height={24} rounded="md" />
      <Skeleton width="100%" height={300} rounded="lg" />
    </div>
  </div>
)

export default Skeleton
