import api from '../utils/axios'

export const requestsService = {
  // Get pending requests
  getPendingRequests: async () => {
    const response = await api.get('/admin/requests')
    return response.data
  },

  // Get all requests
  getAllRequests: async () => {
    const response = await api.get('/requests')
    return response.data
  },

  // Get my requests
  getMyRequests: async () => {
    const response = await api.get('/requests/my')
    return response.data
  },

  // Create access request
  createRequest: async (requestData) => {
    const response = await api.post('/requests', requestData)
    return response.data
  },

  // Approve request (admin only)
  approveRequest: async (requestId, duration) => {
    const response = await api.post(`/admin/requests/${requestId}/approve`, { duration })
    return response.data
  },

  // Reject request (admin only)
  rejectRequest: async (requestId, reason) => {
    const response = await api.post(`/admin/requests/${requestId}/reject`, { reason })
    return response.data
  },

  // Get active sessions (admin only - all sessions)
  getActiveSessions: async () => {
    const response = await api.get('/admin/sessions')
    return response.data
  },

  // Get my active sessions
  getMyActiveSessions: async () => {
    const response = await api.get('/requests/sessions/my')
    return response.data
  },

  // Terminate session (admin only)
  terminateSession: async (sessionId) => {
    const response = await api.delete(`/admin/sessions/${sessionId}`)
    return response.data
  },

  // Extend session (admin only)
  extendSession: async (sessionId, duration) => {
    const response = await api.post(`/admin/sessions/${sessionId}/extend`, { duration })
    return response.data
  },
}

export default requestsService
