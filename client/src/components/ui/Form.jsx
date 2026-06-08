import React from 'react'
import { motion } from 'framer-motion'
import FormInput from './FormInput'
import FormSelect from './FormSelect'

const Form = ({
  children,
  onSubmit,
  className = '',
  variant = 'default',
  loading = false,
  submitText = 'Submit',
  cancelText = 'Cancel',
  onCancel,
  showCancel = true,
  submitButtonProps = {}
}) => {
  const variants = {
    default: {
      background: 'bg-gray-800/30',
      border: 'border-gray-700'
    },
    glass: {
      background: 'bg-white/5',
      border: 'border-white/10'
    },
    corporate: {
      background: 'bg-white',
      border: 'border-gray-200'
    }
  }

  const currentVariant = variants[variant] || variants.default

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!loading && onSubmit) {
      onSubmit(e)
    }
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      className={`${currentVariant.background} ${currentVariant.border} border rounded-2xl p-6 space-y-6 ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}

      <div className="flex gap-3 pt-4">
        {showCancel && onCancel && (
          <motion.button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl transition-colors disabled:opacity-50"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {cancelText}
          </motion.button>
        )}
        
        <motion.button
          type="submit"
          disabled={loading}
          className={`flex-1 px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2`}
          whileHover={!loading ? { scale: 1.02 } : {}}
          whileTap={!loading ? { scale: 0.98 } : {}}
          {...submitButtonProps}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Processing...
            </>
          ) : (
            submitText
          )}
        </motion.button>
      </div>
    </motion.form>
  )
}

export { Form, FormInput, FormSelect }
export default Form
