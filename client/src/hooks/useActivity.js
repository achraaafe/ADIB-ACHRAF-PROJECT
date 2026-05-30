import { useQuery } from '@tanstack/react-query'
import { activityService } from '../services/activity.service'

export const useAllActivityLogs = () => {
  return useQuery({
    queryKey: ['activity-logs'],
    queryFn: () => activityService.getAllActivityLogs(),
  })
}

export const useUserActivityLogs = (userId) => {
  return useQuery({
    queryKey: ['activity-logs', 'user', userId],
    queryFn: () => activityService.getActivityLogsByUser(userId),
    enabled: !!userId,
  })
}

export const useActivityLogsByDateRange = (startDate, endDate) => {
  return useQuery({
    queryKey: ['activity-logs', 'range', startDate, endDate],
    queryFn: () => activityService.getActivityLogsByDateRange(startDate, endDate),
    enabled: !!startDate && !!endDate,
  })
}
