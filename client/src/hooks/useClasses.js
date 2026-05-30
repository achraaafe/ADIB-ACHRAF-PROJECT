import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { classesService } from '../services/classes.service'

export const useAllClasses = () => {
  return useQuery({
    queryKey: ['classes'],
    queryFn: () => classesService.getAllClasses(),
  })
}

export const useClass = (classId) => {
  return useQuery({
    queryKey: ['classes', classId],
    queryFn: () => classesService.getClassById(classId),
    enabled: !!classId,
  })
}

export const useMyClasses = () => {
  return useQuery({
    queryKey: ['classes', 'my'],
    queryFn: () => classesService.getClassesByRole(),
  })
}

export const useCreateClass = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (classData) => classesService.createClass(classData),
    onSuccess: () => {
      queryClient.invalidateQueries(['classes'])
    },
  })
}

export const useUpdateClass = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ classId, classData }) => classesService.updateClass(classId, classData),
    onSuccess: (_, { classId }) => {
      queryClient.invalidateQueries(['classes'])
      queryClient.invalidateQueries(['classes', classId])
    },
  })
}

export const useDeleteClass = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (classId) => classesService.deleteClass(classId),
    onSuccess: () => {
      queryClient.invalidateQueries(['classes'])
    },
  })
}
