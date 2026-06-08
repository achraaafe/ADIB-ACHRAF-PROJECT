import React from 'react'
import { motion } from 'framer-motion'
import { Sun, Moon, Monitor } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

const ThemeToggle = ({ variant = 'button' }) => {
  const { theme, setTheme, toggleTheme } = useTheme()

  if (variant === 'button') {
    return (
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleTheme}
        className="relative w-12 h-12 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center overflow-hidden"
      >
        <motion.div
          initial={false}
          animate={{
            rotate: theme === 'dark' ? 0 : 180,
            scale: theme === 'dark' ? 1 : 0,
            opacity: theme === 'dark' ? 1 : 0
          }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <Moon className="w-5 h-5 text-yellow-400" />
        </motion.div>
        <motion.div
          initial={false}
          animate={{
            rotate: theme === 'light' ? 0 : -180,
            scale: theme === 'light' ? 1 : 0,
            opacity: theme === 'light' ? 1 : 0
          }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <Sun className="w-5 h-5 text-orange-400" />
        </motion.div>
      </motion.button>
    )
  }

  if (variant === 'switch') {
    return (
      <div className="flex items-center gap-2 bg-gray-800 rounded-xl p-1 border border-gray-700">
        <button
          onClick={() => setTheme('light')}
          className={`relative px-3 py-2 rounded-lg transition-all ${
            theme === 'light' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Sun className="w-4 h-4" />
        </button>
        <button
          onClick={() => setTheme('dark')}
          className={`relative px-3 py-2 rounded-lg transition-all ${
            theme === 'dark' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Moon className="w-4 h-4" />
        </button>
      </div>
    )
  }

  if (variant === 'dropdown') {
    return (
      <div className="relative group">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-10 h-10 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center"
        >
          {theme === 'dark' ? <Moon className="w-5 h-5 text-yellow-400" : <Sun className="w-5 h-5 text-orange-400" />}
        </motion.button>
        
        <div className="absolute right-0 top-full mt-2 w-40 bg-gray-800 border border-gray-700 rounded-xl overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
          <button
            onClick={() => setTheme('light')}
            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${
              theme === 'light' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-700 hover:text-white'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span className="text-sm">Light</span>
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${
              theme === 'dark' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-700 hover:text-white'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span className="text-sm">Dark</span>
          </button>
        </div>
      </div>
    )
  }

  return null
}

export default ThemeToggle
