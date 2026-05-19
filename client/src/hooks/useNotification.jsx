import { useState, useEffect } from 'react'

export const useNotification = () => {
  const [notification, setNotification] = useState(null)
  
  const showNotification = (type, message, duration = 3000) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), duration)
  }
  
  const hideNotification = () => setNotification(null)
  
  return { notification, showNotification, hideNotification }
}
