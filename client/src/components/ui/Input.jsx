import { motion } from 'framer-motion'
import { forwardRef } from 'react'

const Input = forwardRef(({ 
  label, 
  error, 
  icon: Icon,
  className = '',
  ...props 
}, ref) => {
  return (
    <div className="saas-fld">
      {label && (
        <label>
          {label}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {Icon && (
          <Icon style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', width: '20px', height: '20px', color: '#9a9894' }} />
        )}
        <motion.input
          whileFocus={{ scale: 1.01 }}
          ref={ref}
          className={`saas-input ${Icon ? 'saas-input-with-icon' : ''} ${error ? 'saas-input-error' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ fontSize: '13px', color: '#ef4444' }}
        >
          {error}
        </motion.p>
      )}
    </div>
  )
})

Input.displayName = 'Input'

export default Input
