import { motion } from 'framer-motion'

const Card = ({ 
  children, 
  variant = 'default',
  hover = true,
  className = '',
  ...props 
}) => {
  const baseStyles = 'rounded-2xl border backdrop-blur-xl'
  
  const variants = {
    default: 'glass border-white/10 shadow-2xl',
    primary: 'bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20 shadow-lg shadow-primary/10',
    success: 'bg-gradient-to-br from-success/10 to-emerald-600/10 border-success/20 shadow-lg shadow-success/10',
    danger: 'bg-gradient-to-br from-danger/10 to-red-600/10 border-danger/20 shadow-lg shadow-danger/10',
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={hover ? {
        scale: 1.02,
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        borderColor: 'rgba(255, 255, 255, 0.3)',
      } : {}}
      transition={{ duration: 0.3 }}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export default Card
