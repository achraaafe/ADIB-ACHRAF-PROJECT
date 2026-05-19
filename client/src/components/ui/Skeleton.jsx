import { motion } from 'framer-motion'

const Skeleton = ({ className = '', variant = 'default' }) => {
  const variants = {
    default: 'bg-white/10',
    primary: 'bg-primary/20',
    secondary: 'bg-secondary/20',
  }
  
  return (
    <motion.div
      animate={{
        opacity: [0.5, 1, 0.5],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={`rounded-lg ${variants[variant]} ${className}`}
    />
  )
}

export default Skeleton
