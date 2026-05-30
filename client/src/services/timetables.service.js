import api from './auth.service'

export const timetablesService = {
  // Get all timetables
  getAllTimetables: async () => {
    const response = await api.get('/timetables')
    return response.data
  },

  // Get timetables by class
  getTimetablesByClass: async (classId) => {
    const response = await api.get(`/timetables/class/${classId}`)
    return response.data
  },

  // Get timetables by role (teacher's classes)
  getTimetablesByRole: async () => {
    const response = await api.get('/timetables/my-timetables')
    return response.data
  },

  // Create new timetable entry
  createTimetable: async (timetableData) => {
    const response = await api.post('/timetables', timetableData)
    return response.data
  },

  // Update timetable entry
  updateTimetable: async (timetableId, timetableData) => {
    const response = await api.put(`/timetables/${timetableId}`, timetableData)
    return response.data
  },

  // Delete timetable entry
  deleteTimetable: async (timetableId) => {
    const response = await api.delete(`/timetables/${timetableId}`)
    return response.data
  },

  // Get active policy for class based on current time
  getActivePolicy: async (classId) => {
    const response = await api.get(`/timetables/class/${classId}/active-policy`)
    return response.data
  },
}

export default timetablesService
