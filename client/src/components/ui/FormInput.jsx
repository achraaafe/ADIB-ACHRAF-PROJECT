import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Eye, EyeOff, AlertCircle, CheckCircle, Lock, Mail, User, Phone, Globe } from 'lucide-react'

const FormInput = ({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  onBlur,
  error,
  success,
  helperText,
  required = false,
  disabled = false,
  icon: Icon,
  variant = 'default',
  size = 'md',
  className = '',
  validation,
  onValidationChange
}) => {
  const [showPassword, setShowPassword] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [internalError, setInternalError] = useState('')

  const sizes = {
    sm: 'h-9 text-sm px-3',
    md: 'h-11 text-base px-4',
    lg: 'h-14 text-lg px-5'
  }

  const variants = {
    default: {
      background: 'bg-gray-800/50',
      border: 'border-gray-600',
      focus: 'focus:border-primary',
      text: 'text-white',
      placeholder: 'placeholder-gray-400'
    },
    glass: {
      background: 'bg-white/5',
      border: 'border-white/10',
      focus: 'focus:border-primary/50',
      text: 'text-white',
      placeholder: 'placeholder-gray-500'
    },
    corporate: {
      background: 'bg-white',
      border: 'border-gray-300',
      focus: 'focus:border-blue-500',
      text: 'text-gray-900',
      placeholder: 'placeholder-gray-400'
    }
  }

  const currentVariant = variants[variant] || variants.default

  useEffect(() => {
    if (validation && value) {
      const validationResult = validation(value)
      setInternalError(validationResult)
      if (onValidationChange) {
        onValidationChange(!validationResult)
      }
    }
  }, [value, validation, onValidationChange])

  const handleBlur = (e) => {
    setIsFocused(false)
    if (onBlur) onBlur(e)
  }

  const getIcon = () => {
    if (Icon) return Icon
    switch (type) {
      case 'password': return Lock
      case 'email': return Mail
      case 'tel': return Phone
      case 'url': return Globe
      default: return User
    }
  }

  const InputIcon = getIcon()

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className={`block text-sm font-medium ${currentVariant.text}`}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        {InputIcon && (
          <div className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${currentVariant.placeholder}`}>
            <InputIcon className="w-5 h-5" />
          </div>
        )}
        
        <motion.input
          type={showPassword ? 'text' : type}
          value={value}
          onChange={onChange}
          onBlur={handleBlur}
          onFocus={() => setIsFocused(true)}
          disabled={disabled}
          placeholder={placeholder}
          className={`w-full ${sizes[size]} ${currentVariant.background} ${currentVariant.border} ${currentVariant.text} ${currentVariant.placeholder} border rounded-xl transition-all duration-200 outline-none ${
            InputIcon ? 'pl-10' : 'pl-4'
          } ${type === 'password' ? 'pr-10' : 'pr-4'} ${
            isFocused ? currentVariant.focus : ''
          } ${
            error || internalError ? 'border-red-500 focus:border-red-500' : ''
          } ${
            success && !error ? 'border-green-500 focus:border-green-500' : ''
          } ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          animate={{
            boxShadow: isFocused ? `0 0 0 3px ${currentVariant.focus.includes('primary') ? 'rgba(249, 115, 22, 0.1)' : 'rgba(59, 130, 246, 0.1)'}` : 'none'
          }}
        />
        
        {type === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        )}
        
        {(error || internalError) && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-red-500">
            <AlertCircle className="w-5 h-5" />
          </div>
        )}
        
        {success && !error && !internalError && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500">
            <CheckCircle className="w-5 h-5" />
          </div>
        )}
      </div>
      
      {(helperText || error || internalError) && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-xs ${error || internalError ? 'text-red-400' : 'text-gray-400'}`}
        >
          {error || internalError || helperText}
        </motion.div>
      )}
    </div>
  )
}

export default FormInput
