import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children,
  size = 'md',
  className = ''
}) => {
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }
  
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.60)',
              backdropFilter: 'blur(4px)',
              zIndex: 50
            }}
          />
          
          {/* Modal */}
          <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '16px' }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className={`saas-form-card ${className}`}
              style={{ animation: 'none', opacity: 1, transform: 'none', width: '100%', maxWidth: sizes[size] }}
            >
              {/* Header */}
              {title && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#f0efed' }}>{title}</h3>
                  <button
                    onClick={onClose}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#9a9894',
                      cursor: 'pointer',
                      padding: '4px',
                      transition: 'all 0.18s',
                      borderRadius: '4px'
                    }}
                    onMouseEnter={(e) => e.target.style.color = '#f0efed'}
                    onMouseLeave={(e) => e.target.style.color = '#9a9894'}
                  >
                    <X style={{ width: '24px', height: '24px' }} />
                  </button>
                </div>
              )}
              
              {/* Content */}
              {children}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}

export default Modal
