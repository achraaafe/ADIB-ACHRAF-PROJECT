import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { create } from 'zustand'
import { CheckCircle, XCircle, AlertCircle, Info, X, Loader2 } from 'lucide-react'

// Toast store for managing toasts
const useToastStore = create((set) => ({
  toasts: [],
  addToast: (toast) => set((state) => ({
    toasts: [...state.toasts, { ...toast, id: Date.now() }]
  })),
  removeToast: (id) => set((state) => ({
    toasts: state.toasts.filter((toast) => toast.id !== id)
  })),
  clearToasts: () => set({ toasts: [] })
}))

const Toast = ({ toast, onRemove }) => {
  const { type = 'info', title, message, duration = 5000, action } = toast

  const variants = {
    success: {
      icon: CheckCircle,
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/30',
      iconColor: 'text-green-500',
      shadow: 'shadow-green-500/20'
    },
    error: {
      icon: XCircle,
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500/30',
      iconColor: 'text-red-500',
      shadow: 'shadow-red-500/20'
    },
    warning: {
      icon: AlertCircle,
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/30',
      iconColor: 'text-yellow-500',
      shadow: 'shadow-yellow-500/20'
    },
    info: {
      icon: Info,
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      iconColor: 'text-blue-500',
      shadow: 'shadow-blue-500/20'
    },
    loading: {
      icon: Loader2,
      bgColor: 'bg-gray-500/10',
      borderColor: 'border-gray-500/30',
      iconColor: 'text-gray-400',
      shadow: 'shadow-gray-500/20'
    }
  }

  const { icon: Icon, bgColor, borderColor, iconColor, shadow } = variants[type] || variants.info

  return (
    <motion.div
      initial={{ opacity: 0, x: 100, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.9 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`${bgColor} ${borderColor} ${shadow} backdrop-blur-xl border rounded-2xl p-4 min-w-[320px] max-w-md shadow-lg`}
    >
      <div className="flex items-start gap-3">
        <div className={`flex-shrink-0 ${iconColor}`}>
          <Icon className="w-5 h-5" />
        </div>
        
        <div className="flex-1 min-w-0">
          {title && (
            <h4 className="text-sm font-semibold text-white mb-1">
              {title}
            </h4>
          )}
          {message && (
            <p className="text-sm text-gray-300">
              {message}
            </p>
          )}
          {action && (
            <button
              onClick={action.onClick}
              className="mt-2 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
            >
              {action.label}
            </button>
          )}
        </div>

        <button
          onClick={() => onRemove(toast.id)}
          className="flex-shrink-0 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  )
}

const ToastContainer = () => {
  const { toasts, removeToast } = useToastStore()

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <Toast toast={toast} onRemove={removeToast} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  )
}

// Toast hook for easy usage
export const useToast = () => {
  const { addToast, removeToast, clearToasts } = useToastStore()

  const toast = ({ type = 'info', title, message, duration = 5000, action }) => {
    const id = addToast({ type, title, message, duration, action })
    
    if (duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, duration)
    }
    
    return id
  }

  return {
    toast,
    success: (props) => toast({ ...props, type: 'success' }),
    error: (props) => toast({ ...props, type: 'error' }),
    warning: (props) => toast({ ...props, type: 'warning' }),
    info: (props) => toast({ ...props, type: 'info' }),
    loading: (props) => toast({ ...props, type: 'loading', duration: 0 }),
    remove: removeToast,
    clear: clearToasts
  }
}

// Convenience functions
export const toast = {
  success: (message, title = 'Success') => {
    const { success } = useToast.getState()
    success({ title, message })
  },
  error: (message, title = 'Error') => {
    const { error } = useToast.getState()
    error({ title, message })
  },
  warning: (message, title = 'Warning') => {
    const { warning } = useToast.getState()
    warning({ title, message })
  },
  info: (message, title = 'Info') => {
    const { info } = useToast.getState()
    info({ title, message })
  },
  loading: (message, title = 'Loading') => {
    const { loading } = useToast.getState()
    loading({ title, message })
  },
  dismiss: (id) => {
    const { removeToast } = useToast.getState()
    removeToast(id)
  },
  clear: () => {
    const { clearToasts } = useToast.getState()
    clearToasts()
  }
}

export default ToastContainer
