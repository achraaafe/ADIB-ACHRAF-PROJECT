import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  loading = false, 
  icon: Icon,
  className = '',
  ...props 
}) => {
  const baseStyles = 'font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed'
  
  const variants = {
    primary: 'bg-gradient-to-r from-primary via-purple-500 to-secondary text-white shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-105 active:scale-95',
    secondary: 'glass text-white border border-white/20 hover:bg-white/10 hover:border-white/30',
    success: 'bg-gradient-to-r from-success to-emerald-600 text-white shadow-lg shadow-success/25 hover:shadow-success/40 hover:scale-105 active:scale-95',
    danger: 'bg-gradient-to-r from-danger to-red-600 text-white shadow-lg shadow-danger/25 hover:shadow-danger/40 hover:scale-105 active:scale-95',
    ghost: 'text-gray-300 hover:text-white hover:bg-white/5',
  }
  
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  }
  
  return (
    <motion.button
      whileHover={{ scale: loading ? 1 : 1.02 }}
      whileTap={{ scale: loading ? 1 : 0.98 }}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={loading}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {Icon && !loading && <Icon className="w-4 h-4" />}
      {children}
    </motion.button>
  )
}

export default Button
