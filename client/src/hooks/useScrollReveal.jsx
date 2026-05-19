import { useInView } from 'react-intersection-observer'
import { motion } from 'framer-motion'

export const useScrollReveal = (threshold = 0.1) => {
  const [ref, inView] = useInView({
    threshold,
    triggerOnce: true,
  })
  
  const variants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0 },
  }
  
  return {
    ref,
    inView,
    variants,
    initial: 'hidden',
    animate: inView ? 'visible' : 'hidden',
    transition: { duration: 0.5, ease: 'easeOut' },
  }
}
