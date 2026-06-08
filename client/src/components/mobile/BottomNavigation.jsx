import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Home, Users, BarChart3, Settings, Bell, Plus } from 'lucide-react'

const BottomNavigation = ({ activeTab, onTabChange, items }) => {
  const defaultItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'users', icon: Users, label: 'Users' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
    { id: 'notifications', icon: Bell, label: 'Notifications' },
    { id: 'settings', icon: Settings, label: 'Settings' }
  ]

  const navigationItems = items || defaultItems

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div className="bg-gray-900/95 backdrop-blur-lg border-t border-gray-800 px-2 py-2 safe-area-bottom">
        <div className="flex items-center justify-around">
          {navigationItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id

            return (
              <motion.button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className="flex flex-col items-center justify-center py-2 px-4 relative"
                whileTap={{ scale: 0.9 }}
              >
                <motion.div
                  className={`relative ${isActive ? 'text-primary' : 'text-gray-400'}`}
                  animate={{
                    scale: isActive ? 1.1 : 1
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <Icon className="w-6 h-6" />
                  
                  {isActive && (
                    <motion.div
                      className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-primary rounded-full"
                      layoutId="activeTab"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                </motion.div>
                
                <motion.span
                  className={`text-xs mt-1 ${isActive ? 'text-white font-medium' : 'text-gray-400'}`}
                  animate={{
                    opacity: isActive ? 1 : 0.7
                  }}
                >
                  {item.label}
                </motion.span>
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default BottomNavigation
