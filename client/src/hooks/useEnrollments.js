import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { enrollmentsService } from '../services/enrollments.service'

export const useAllEnrollments = () => {
  return useQuery({
    queryKey: ['enrollments'],
    queryFn: () => enrollmentsService.getAllEnrollments(),
  })
}

export const useClassEnrollments = (classId) => {
  return useQuery({
    queryKey: ['enrollments', 'class', classId],
    queryFn: () => enrollmentsService.getEnrollmentsByClass(classId),
    enabled: !!classId,
  })
}

export const useMyEnrollments = () => {
  return useQuery({
    queryKey: ['enrollments', 'my'],
    queryFn: () => enrollmentsService.getEnrollmentsByRole(),
  })
}

export const useEnrollStudent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (enrollmentData) => enrollmentsService.enrollStudent(enrollmentData),
    onSuccess: () => {
      queryClient.invalidateQueries(['enrollments'])
    },
  })
}

export const useRemoveEnrollment = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (enrollmentId) => enrollmentsService.removeEnrollment(enrollmentId),
    onSuccess: () => {
      queryClient.invalidateQueries(['enrollments'])
    },
  })
}
