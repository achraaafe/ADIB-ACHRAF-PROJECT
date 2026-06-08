import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Check, Search } from 'lucide-react'

const FormSelect = ({
  label,
  placeholder = 'Select an option',
  value,
  onChange,
  options = [],
  error,
  helperText,
  required = false,
  disabled = false,
  searchable = false,
  variant = 'default',
  size = 'md',
  className = '',
  multiple = false
}) => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState('')
  const selectRef = React.useRef(null)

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
      placeholder: 'placeholder-gray-400',
      dropdown: 'bg-gray-800'
    },
    glass: {
      background: 'bg-white/5',
      border: 'border-white/10',
      focus: 'focus:border-primary/50',
      text: 'text-white',
      placeholder: 'placeholder-gray-500',
      dropdown: 'bg-gray-900/95'
    },
    corporate: {
      background: 'bg-white',
      border: 'border-gray-300',
      focus: 'focus:border-blue-500',
      text: 'text-gray-900',
      placeholder: 'placeholder-gray-400',
      dropdown: 'bg-white'
    }
  }

  const currentVariant = variants[variant] || variants.default

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const selectedOptions = multiple
    ? options.filter(opt => value?.includes(opt.value))
    : options.find(opt => opt.value === value)

  const displayValue = multiple
    ? selectedOptions.map(opt => opt.label).join(', ')
    : selectedOptions?.label || placeholder

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (option) => {
    if (multiple) {
      const newValue = value?.includes(option.value)
        ? value.filter(v => v !== option.value)
        : [...(value || []), option.value]
      onChange(newValue)
    } else {
      onChange(option.value)
      setIsOpen(false)
    }
  }

  return (
    <div className={`space-y-2 ${className}`} ref={selectRef}>
      {label && (
        <label className={`block text-sm font-medium ${currentVariant.text}`}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        <motion.button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`w-full ${sizes[size]} ${currentVariant.background} ${currentVariant.border} ${currentVariant.text} ${currentVariant.placeholder} border rounded-xl transition-all duration-200 outline-none text-left px-4 flex items-center justify-between ${
            error ? 'border-red-500' : ''
          } ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          whileHover={!disabled ? { scale: 1.01 } : {}}
          whileTap={!disabled ? { scale: 0.99 } : {}}
        >
          <span className={value ? '' : currentVariant.placeholder}>
            {displayValue}
          </span>
          <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </motion.button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`absolute z-50 w-full mt-2 ${currentVariant.dropdown} border border-gray-700 rounded-xl shadow-2xl overflow-hidden max-h-64 overflow-y-auto`}
            >
              {searchable && (
                <div className="p-3 border-b border-gray-700">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary text-sm"
                    />
                  </div>
                </div>
              )}

              {filteredOptions.length === 0 ? (
                <div className="p-4 text-center text-gray-400 text-sm">
                  No options found
                </div>
              ) : (
                filteredOptions.map((option) => {
                  const isSelected = multiple
                    ? value?.includes(option.value)
                    : value === option.value

                  return (
                    <motion.button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelect(option)}
                      className={`w-full px-4 py-3 text-left transition-colors flex items-center justify-between ${
                        isSelected ? 'bg-primary/20' : 'hover:bg-gray-700/50'
                      }`}
                      whileHover={{ scale: 1.02 }}
                    >
                      <span className={currentVariant.text}>{option.label}</span>
                      {isSelected && <Check className="w-4 h-4 text-primary" />}
                    </motion.button>
                  )
                })
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {(helperText || error) && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-xs ${error ? 'text-red-400' : 'text-gray-400'}`}
        >
          {error || helperText}
        </motion.div>
      )}
    </div>
  )
}

export default FormSelect
