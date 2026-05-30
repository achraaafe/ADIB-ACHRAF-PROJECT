import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

class WebSocketService {
  constructor() {
    this.socket = null
    this.listeners = new Map()
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectDelay = 1000
  }

  connect() {
    if (this.socket?.connected) {
      console.log('WebSocket already connected')
      return this.socket
    }

    const token = localStorage.getItem('token')
    
    console.log('Connecting to WebSocket at:', SOCKET_URL)
    
    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.reconnectDelay,
    })

    this.socket.on('connect', () => {
      console.log('✅ WebSocket connected successfully')
      this.reconnectAttempts = 0
    })

    this.socket.on('disconnect', (reason) => {
      console.log('❌ WebSocket disconnected:', reason)
    })

    this.socket.on('connect_error', (error) => {
      console.error('❌ WebSocket connection error:', error.message)
      this.reconnectAttempts++
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached')
      }
    })

    // Listen for generic notifications
    this.socket.on('notification', (data) => {
      console.log('📢 Notification received:', data)
      this.listeners.forEach((callback, event) => {
        if (event === 'notification') {
          callback(data)
        }
      })
    })

    return this.socket
  }

  disconnect() {
    if (this.socket) {
      console.log('Disconnecting WebSocket')
      this.socket.disconnect()
      this.socket = null
      this.listeners.clear()
    }
  }

  on(event, callback) {
    if (!this.socket) {
      this.connect()
    }
    
    this.listeners.set(event, callback)
    this.socket.on(event, callback)
    console.log(`📡 Listening for event: ${event}`)
  }

  off(event) {
    if (this.socket) {
      this.socket.off(event)
      this.listeners.delete(event)
      console.log(`🛑 Stopped listening for event: ${event}`)
    }
  }

  emit(event, data) {
    if (!this.socket) {
      this.connect()
    }
    
    console.log(`📤 Emitting event: ${event}`, data)
    this.socket.emit(event, data)
  }

  // Admin events
  onAdminJoin(callback) {
    this.on('admin-join', callback)
  }

  onUserJoin(callback) {
    this.on('user-join', callback)
  }

  onRequestCreated(callback) {
    this.on('request-created', callback)
  }

  onRequestApproved(callback) {
    this.on('request-approved', callback)
  }

  onRequestRejected(callback) {
    this.on('request-rejected', callback)
  }

  onSessionTerminated(callback) {
    this.on('session-terminated', callback)
  }

  onSessionExpired(callback) {
    this.on('session-expired', callback)
  }

  // School mode events
  onPolicyChanged(callback) {
    this.on('policy-changed', callback)
  }

  onClassJoined(callback) {
    this.on('class-joined', callback)
  }

  onClassLeft(callback) {
    this.on('class-left', callback)
  }

  // Emit events
  emitAdminJoin() {
    this.emit('admin-join')
  }

  emitUserJoin(userId) {
    this.emit('user-join', { userId })
  }

  emitClassJoined(classId) {
    this.emit('class-joined', { classId })
  }

  emitClassLeft(classId) {
    this.emit('class-left', { classId })
  }

  // Check connection status
  isConnected() {
    return this.socket?.connected || false
  }
}

export const websocketService = new WebSocketService()

export default websocketService
