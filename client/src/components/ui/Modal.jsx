import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, AlertTriangle, Info, CheckCircle, XCircle } from 'lucide-react'

const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children,
  size = 'md',
  variant = 'default',
  showCloseButton = true,
  closeOnBackdropClick = true,
  closeOnEscape = true,
  className = ''
}) => {
  const sizes = {
    xs: 'max-w-sm',
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-6xl'
  }

  const variants = {
    default: {
      background: 'rgba(29,30,34,0.95)',
      borderColor: 'rgba(50,51,58,0.50)',
      backdrop: 'rgba(0,0,0,0.60)'
    },
    primary: {
      background: 'rgba(249,115,22,0.10)',
      borderColor: 'rgba(249,115,22,0.30)',
      backdrop: 'rgba(249,115,22,0.10)'
    },
    success: {
      background: 'rgba(34,197,94,0.10)',
      borderColor: 'rgba(34,197,94,0.30)',
      backdrop: 'rgba(34,197,94,0.10)'
    },
    danger: {
      background: 'rgba(239,68,68,0.10)',
      borderColor: 'rgba(239,68,68,0.30)',
      backdrop: 'rgba(239,68,68,0.10)'
    },
    glass: {
      background: 'rgba(255,255,255,0.05)',
      borderColor: 'rgba(255,255,255,0.10)',
      backdrop: 'rgba(0,0,0,0.40)'
    }
  }

  const currentVariant = variants[variant] || variants.default

  // Handle escape key
  React.useEffect(() => {
    if (closeOnEscape && isOpen) {
      const handleEscape = (e) => {
        if (e.key === 'Escape') onClose()
      }
      window.addEventListener('keydown', handleEscape)
      return () => window.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, closeOnEscape, onClose])

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeOnBackdropClick ? onClose : undefined}
            style={{
              position: 'fixed',
              inset: 0,
              background: currentVariant.backdrop,
              backdropFilter: 'blur(8px)',
              zIndex: 50
            }}
          />
          
          {/* Modal */}
          <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '16px', overflowY: 'auto' }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className={className}
              style={{
                width: '100%',
                maxWidth: sizes[size],
                background: currentVariant.background,
                border: `1px solid ${currentVariant.borderColor}`,
                borderRadius: '24px',
                padding: '24px',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
                maxHeight: '90vh',
                overflowY: 'auto'
              }}
            >
              {/* Header */}
              {title && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '24px', fontWeight: 700, color: '#f0efed' }}>{title}</h3>
                  {showCloseButton && (
                    <button
                      onClick={onClose}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#9a9894',
                        cursor: 'pointer',
                        padding: '8px',
                        transition: 'all 0.2s',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.color = '#f0efed'
                        e.target.style.background = 'rgba(255,255,255,0.05)'
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.color = '#9a9894'
                        e.target.style.background = 'transparent'
                      }}
                    >
                      <X style={{ width: '20px', height: '20px' }} />
                    </button>
                  )}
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

// Pre-configured modal variants
export const DefaultModal = (props) => <Modal variant="default" {...props} />
export const PrimaryModal = (props) => <Modal variant="primary" {...props} />
export const SuccessModal = (props) => <Modal variant="success" {...props} />
export const DangerModal = (props) => <Modal variant="danger" {...props} />
export const GlassModal = (props) => <Modal variant="glass" {...props} />

// Confirmation modal
export const ConfirmModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger'
}) => (
  <Modal isOpen={isOpen} onClose={onClose} variant={variant} size="sm">
    <div className="text-center">
      <div className={`flex justify-center mb-4 ${
        variant === 'danger' ? 'text-red-500' : 
        variant === 'success' ? 'text-green-500' : 
        'text-blue-500'
      }`}>
        {variant === 'danger' && <AlertTriangle size={48} />}
        {variant === 'success' && <CheckCircle size={48} />}
        {variant === 'default' && <Info size={48} />}
      </div>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-gray-400 mb-6">{message}</p>
      <div className="flex gap-3 justify-center">
        <button
          onClick={onClose}
          className="px-6 py-2 rounded-xl bg-gray-700 hover:bg-gray-600 text-white transition-colors"
        >
          {cancelText}
        </button>
        <button
          onClick={() => {
            onConfirm()
            onClose()
          }}
          className={`px-6 py-2 rounded-xl text-white transition-colors ${
            variant === 'danger' ? 'bg-red-500 hover:bg-red-600' :
            variant === 'success' ? 'bg-green-500 hover:bg-green-600' :
            'bg-blue-500 hover:bg-blue-600'
          }`}
        >
          {confirmText}
        </button>
      </div>
    </div>
  </Modal>
)

// Alert modal
export const AlertModal = ({ 
  isOpen, 
  onClose, 
  title = 'Alert',
  message,
  type = 'info'
}) => (
  <Modal isOpen={isOpen} onClose={onClose} variant={type} size="sm">
    <div className="text-center">
      <div className={`flex justify-center mb-4 ${
        type === 'error' ? 'text-red-500' : 
        type === 'success' ? 'text-green-500' : 
        type === 'warning' ? 'text-yellow-500' :
        'text-blue-500'
      }`}>
        {type === 'error' && <XCircle size={48} />}
        {type === 'success' && <CheckCircle size={48} />}
        {type === 'warning' && <AlertTriangle size={48} />}
        {type === 'info' && <Info size={48} />}
      </div>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-gray-400 mb-6">{message}</p>
      <button
        onClick={onClose}
        className="px-6 py-2 rounded-xl bg-gray-700 hover:bg-gray-600 text-white transition-colors"
      >
        OK
      </button>
    </div>
  </Modal>
)

export default Modal
