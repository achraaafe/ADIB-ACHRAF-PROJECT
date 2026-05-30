import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { timetablesService } from '../services/timetables.service'

export const useAllTimetables = () => {
  return useQuery({
    queryKey: ['timetables'],
    queryFn: () => timetablesService.getAllTimetables(),
  })
}

export const useClassTimetables = (classId) => {
  return useQuery({
    queryKey: ['timetables', 'class', classId],
    queryFn: () => timetablesService.getTimetablesByClass(classId),
    enabled: !!classId,
  })
}

export const useMyTimetables = () => {
  return useQuery({
    queryKey: ['timetables', 'my'],
    queryFn: () => timetablesService.getTimetablesByRole(),
  })
}

export const useCreateTimetable = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (timetableData) => timetablesService.createTimetable(timetableData),
    onSuccess: () => {
      queryClient.invalidateQueries(['timetables'])
    },
  })
}

export const useUpdateTimetable = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ timetableId, timetableData }) => timetablesService.updateTimetable(timetableId, timetableData),
    onSuccess: (_, { classId }) => {
      queryClient.invalidateQueries(['timetables'])
      if (classId) {
        queryClient.invalidateQueries(['timetables', 'class', classId])
      }
    },
  })
}

export const useDeleteTimetable = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (timetableId) => timetablesService.deleteTimetable(timetableId),
    onSuccess: () => {
      queryClient.invalidateQueries(['timetables'])
    },
  })
}

export const useActivePolicy = (classId) => {
  return useQuery({
    queryKey: ['timetables', 'active-policy', classId],
    queryFn: () => timetablesService.getActivePolicy(classId),
    enabled: !!classId,
    refetchInterval: 60000, // Refetch every minute
  })
}
