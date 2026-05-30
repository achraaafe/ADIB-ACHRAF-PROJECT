import api from './auth.service'

export const activityService = {
  // Get all activity logs
  getAllActivityLogs: async () => {
    const response = await api.get('/admin/activity-logs')
    return response.data
  },

  // Get activity logs by user
  getActivityLogsByUser: async (userId) => {
    const response = await api.get(`/admin/activity-logs/user/${userId}`)
    return response.data
  },

  // Get activity logs by date range
  getActivityLogsByDateRange: async (startDate, endDate) => {
    const response = await api.get('/admin/activity-logs', {
      params: { startDate, endDate }
    })
    return response.data
  },
}

export default activityService
