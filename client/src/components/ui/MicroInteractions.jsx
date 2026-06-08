import React from 'react'
import { motion } from 'framer-motion'

// Micro-interaction wrapper component
export const withMicroInteraction = (Component, options = {}) => {
  const {
    hover = true,
    tap = true,
    focus = true,
    hoverScale = 1.02,
    tapScale = 0.98,
    focusScale = 1.01,
    duration = 0.2
  } = options

  return (props) => (
    <motion.div
      whileHover={hover ? { scale: hoverScale } : undefined}
      whileTap={tap ? { scale: tapScale } : undefined}
      whileFocus={focus ? { scale: focusScale } : undefined}
      transition={{ duration }}
      {...props}
    >
      <Component {...props} />
    </motion.div>
  )
}

// Ripple effect component
export const Ripple = ({ color = 'rgba(255, 255, 255, 0.3)', duration = 600 }) => {
  return (
    <style jsx global>{`
      .ripple {
        position: relative;
        overflow: hidden;
      }
      .ripple::after {
        content: '';
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        pointer-events: none;
        background-image: radial-gradient(circle, ${color} 10%, transparent 10.01%);
        background-repeat: no-repeat;
        background-position: 50%;
        transform: scale(10, 10);
        opacity: 0;
        transition: transform 0.5s, opacity 1s;
      }
      .ripple:active::after {
        transform: scale(0, 0);
        opacity: 0.3;
        transition: 0s;
      }
    `}</style>
  )
}

// Magnetic button effect
export const MagneticButton = ({ children, strength = 30, ...props }) => {
  const ref = React.useRef(null)
  const [position, setPosition] = React.useState({ x: 0, y: 0 })

  const handleMouseMove = (e) => {
    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    setPosition({
      x: x / strength,
      y: y / strength
    })
  }

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 })
  }

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{
        x: position.x,
        y: position.y
      }}
      transition={{ type: 'spring', stiffness: 150, damping: 15 }}
      {...props}
    >
      {children}
    </motion.button>
  )
}

// Hover glow effect
export const HoverGlow = ({ children, color = '#00ff88', intensity = 0.5 }) => {
  return (
    <motion.div
      whileHover={{
        boxShadow: `0 0 ${20 * intensity}px ${color}, 0 0 ${40 * intensity}px ${color}`,
        transition: { duration: 0.3 }
      }}
    >
      {children}
    </motion.div>
  )
}

// Text reveal animation
export const TextReveal = ({ children, delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
    >
      {children}
    </motion.div>
  )
}

// Stagger children animation
export const StaggerChildren = ({ children, staggerDelay = 0.1 }) => {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        visible: {
          transition: {
            staggerChildren: staggerDelay
          }
        }
      }}
    >
      {React.Children.map(children, (child, i) => (
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0 }
          }}
          transition={{ duration: 0.5 }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  )
}

// Parallax effect
export const Parallax = ({ children, speed = 0.5, className = '' }) => {
  const ref = React.useRef(null)
  const [offsetY, setOffsetY] = React.useState(0)

  React.useEffect(() => {
    const handleScroll = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect()
        const scrollY = window.scrollY
        const elementTop = rect.top + scrollY
        const offset = (scrollY - elementTop) * speed
        setOffsetY(offset)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [speed])

  return (
    <div ref={ref} className={className} style={{ transform: `translateY(${offsetY}px)` }}>
      {children}
    </div>
  )
}

// Tooltip with animation
export const AnimatedTooltip = ({ children, content, position = 'top' }) => {
  const [isVisible, setIsVisible] = React.useState(false)

  const positions = {
    top: 'bottom-full mb-2',
    bottom: 'top-full mt-2',
    left: 'right-full mr-2',
    right: 'left-full ml-2'
  }

  return (
    <div className="relative inline-block">
      <div onMouseEnter={() => setIsVisible(true)} onMouseLeave={() => setIsVisible(false)}>
        {children}
      </div>
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`absolute ${positions[position]} px-3 py-2 bg-gray-900 text-white text-sm rounded-lg shadow-lg whitespace-nowrap z-50`}
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Progress bar with animation
export const AnimatedProgress = ({ value, max = 100, color = '#00ff88' }) => {
  const percentage = (value / max) * 100

  return (
    <div className="w-full bg-gray-800 rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
      />
    </div>
  )
}

// Skeleton shimmer effect
export const Shimmer = ({ width = '100%', height = '100%', className = '' }) => {
  return (
    <motion.div
      className={`bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 ${className}`}
      style={{ width, height }}
      animate={{
        backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: 'linear'
      }}
    />
  )
}

export default {
  withMicroInteraction,
  Ripple,
  MagneticButton,
  HoverGlow,
  TextReveal,
  StaggerChildren,
  Parallax,
  AnimatedTooltip,
  AnimatedProgress,
  Shimmer
}
