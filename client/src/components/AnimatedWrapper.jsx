/**
 * AnimatedWrapper Component
 * Cinematic animations using Framer Motion for EDUNET Enterprise
 */

import React from 'react';
import { motion } from 'framer-motion';

const AnimatedWrapper = ({
  children,
  animation = 'fadeIn',
  delay = 0,
  duration = 0.5,
  className = '',
  ...props
}) => {
  const animations = {
    fadeIn: {
      hidden: { opacity: 0 },
      visible: { 
        opacity: 1,
        transition: { duration, delay }
      }
    },
    slideUp: {
      hidden: { opacity: 0, y: 50 },
      visible: { 
        opacity: 1, 
        y: 0,
        transition: { duration, delay, type: 'spring', stiffness: 100 }
      }
    },
    slideDown: {
      hidden: { opacity: 0, y: -50 },
      visible: { 
        opacity: 1, 
        y: 0,
        transition: { duration, delay, type: 'spring', stiffness: 100 }
      }
    },
    slideLeft: {
      hidden: { opacity: 0, x: 50 },
      visible: { 
        opacity: 1, 
        x: 0,
        transition: { duration, delay, type: 'spring', stiffness: 100 }
      }
    },
    slideRight: {
      hidden: { opacity: 0, x: -50 },
      visible: { 
        opacity: 1, 
        x: 0,
        transition: { duration, delay, type: 'spring', stiffness: 100 }
      }
    },
    scale: {
      hidden: { opacity: 0, scale: 0.8 },
      visible: { 
        opacity: 1, 
        scale: 1,
        transition: { duration, delay, type: 'spring', stiffness: 100 }
      }
    },
    rotate: {
      hidden: { opacity: 0, rotate: -180 },
      visible: { 
        opacity: 1, 
        rotate: 0,
        transition: { duration, delay, type: 'spring', stiffness: 100 }
      }
    },
    blurIn: {
      hidden: { opacity: 0, filter: 'blur(10px)' },
      visible: { 
        opacity: 1, 
        filter: 'blur(0px)',
        transition: { duration, delay }
      }
    },
    bounce: {
      hidden: { opacity: 0, y: -100 },
      visible: { 
        opacity: 1, 
        y: 0,
        transition: { 
          duration, 
          delay,
          type: 'spring',
          stiffness: 300,
          damping: 20
        }
      }
    }
  };

  const selectedAnimation = animations[animation] || animations.fadeIn;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={selectedAnimation}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedWrapper;
