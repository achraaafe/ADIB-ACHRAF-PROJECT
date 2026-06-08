import api from '../utils/axios'

export const chatService = {
  // Get messages by chat type
  getMessages: async (chatType, classId = null) => {
    const params = classId ? `?classId=${classId}` : ''
    const response = await api.get(`/chat/${chatType}${params}`)
    return response.data
  },

  // Send text message
  sendMessage: async (chatType, messageData) => {
    const response = await api.post(`/chat/${chatType}`, messageData)
    return response.data
  },

  // Send file message (image, audio, document)
  sendFileMessage: async (chatType, formData) => {
    const response = await api.post(`/chat/${chatType}/file`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  },

  // Edit message
  editMessage: async (messageId, messageData) => {
    const response = await api.put(`/chat/message/${messageId}`, messageData)
    return response.data
  },

  // Delete message
  deleteMessage: async (messageId) => {
    const response = await api.delete(`/chat/message/${messageId}`)
    return response.data
  },

  // Pin message
  pinMessage: async (messageId) => {
    const response = await api.put(`/chat/message/${messageId}/pin`)
    return response.data
  },

  // Unpin message
  unpinMessage: async (messageId) => {
    const response = await api.put(`/chat/message/${messageId}/unpin`)
    return response.data
  },

  // Add reaction to message
  addReaction: async (messageId, emoji) => {
    const response = await api.post(`/chat/message/${messageId}/reaction`, { emoji })
    return response.data
  },

  // Remove reaction from message
  removeReaction: async (messageId, emoji) => {
    const response = await api.delete(`/chat/message/${messageId}/reaction/${emoji}`)
    return response.data
  },

  // Clear chat (admin only)
  clearChat: async (chatType, classId = null) => {
    const params = classId ? `?classId=${classId}` : ''
    const response = await api.delete(`/chat/${chatType}${params}`)
    return response.data
  }
}

export default chatService
