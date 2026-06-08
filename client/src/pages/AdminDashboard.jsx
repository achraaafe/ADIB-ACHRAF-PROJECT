import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'
import { useNavigate } from 'react-router-dom'
import api from '../utils/axios'
import Statistics from './Statistics'
import {
  LayoutList,
  History,
  Link as LinkIcon,
  BarChart3, 
  FileText, 
  User, 
  LogOut, 
  Sun, 
  Moon, 
  Shield, 
  Globe, 
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  Trash2,
  Check,
  X,
  Users,
  Plus,
  Calendar,
  Settings
} from 'lucide-react'
import GlassButton from '../components/GlassButton'
import GlassCard from '../components/GlassCard'
import GlassInput from '../components/GlassInput'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import AnimatedBackground from '../components/animations/AnimatedBackground'
import TabTransitions from '../components/animations/TabTransitions'
import { useNotification } from '../hooks/useNotification'
import { useAuthStore } from '../store/auth.store'
import { useUIStore } from '../store/ui.store'
import { useDashboardStore } from '../store/dashboard.store'
import { usePendingRequests, useAllRequests, useActiveSessions, useApproveRequest, useRejectRequest, useTerminateSession } from '../hooks/useRequests'
import { useAllClasses, useCreateClass, useDeleteClass, useUpdateClass } from '../hooks/useClasses'
import { useAllPolicies, useCreatePolicy, useDeletePolicy, useUpdatePolicy } from '../hooks/usePolicies'
import { useAllEnrollments, useEnrollStudent, useRemoveEnrollment } from '../hooks/useEnrollments'
import { useAllTimetables, useCreateTimetable, useDeleteTimetable } from '../hooks/useTimetables'
import { useAllUsers, useCreateUser, useUpdateUser, useDeleteUser } from '../hooks/useUsers'
import { useAllActivityLogs } from '../hooks/useActivity'
import { websocketService } from '../services/websocket.service'
import { requestsService } from '../services/requests.service'
import { CardSkeleton, TableSkeleton } from '../components/ui/LoadingSkeleton'

function AdminDashboard() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const { notification, showNotification, hideNotification } = useNotification()
  const activeTab = useDashboardStore((state) => state.activeTab)
  const setActiveTab = useDashboardStore((state) => state.setActiveTab)
  
  // Use React Query hooks for data fetching
  const { data: pendingRequests = [], isLoading: pendingLoading, refetch: refetchPending } = usePendingRequests()
  const { data: allRequests = [], isLoading: allRequestsLoading, refetch: refetchAll } = useAllRequests()
  const { data: activeSessions = [], isLoading: sessionsLoading, refetch: refetchSessions } = useActiveSessions()
  const { data: activityLogs = [], isLoading: logsLoading } = useAllActivityLogs()
  const { data: classes = [], isLoading: classesLoading } = useAllClasses()
  const { data: policies = [], isLoading: policiesLoading } = useAllPolicies()
  const { data: users = [], isLoading: usersLoading } = useAllUsers()
  const { data: enrollments = [], isLoading: enrollmentsLoading } = useAllEnrollments()
  const { data: timetables = [], isLoading: timetablesLoading } = useAllTimetables()
  
  // Mutations
  const approveRequest = useApproveRequest()
  const rejectRequest = useRejectRequest()
  const terminateSession = useTerminateSession()
  const createClass = useCreateClass()
  const deleteClass = useDeleteClass()
  const updateClass = useUpdateClass()
  const createPolicy = useCreatePolicy()
  const deletePolicy = useDeletePolicy()
  const updatePolicy = useUpdatePolicy()
  const enrollStudent = useEnrollStudent()
  const removeEnrollment = useRemoveEnrollment()
  const createTimetable = useCreateTimetable()
  const deleteTimetable = useDeleteTimetable()
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const deleteUser = useDeleteUser()
  
  const [selectedRequests, setSelectedRequests] = useState([])
  const [createClassDialog, setCreateClassDialog] = useState({ open: false, name: '', grade: '', room: '' })
  const [createPolicyDialog, setCreatePolicyDialog] = useState({ open: false, name: '', mode: 'whitelist', description: '', whitelist: '', blacklist: '', categories: '' })
  const [editPolicyDialog, setEditPolicyDialog] = useState({ open: false, policyId: null, name: '', mode: 'whitelist', description: '', whitelist: '', blacklist: '', categories: '' })
  const [previewPolicyDialog, setPreviewPolicyDialog] = useState({ open: false, policy: null })
  const [enrollDialog, setEnrollDialog] = useState({ open: false, classId: null, userId: '' })
  const [bulkEnrollDialog, setBulkEnrollDialog] = useState({ open: false, classId: null, selectedUsers: [] })
  const [bulkAssignPolicyDialog, setBulkAssignPolicyDialog] = useState({ open: false, policyId: null, selectedClasses: [] })
  const [timetableDialog, setTimetableDialog] = useState({ open: false, classId: null, dayOfWeek: 'Monday', startTime: '', endTime: '', policyId: '' })
  const [createUserDialog, setCreateUserDialog] = useState({ open: false, username: '', email: '', password: '', role: 'user', fullName: '' })
  const [editUserDialog, setEditUserDialog] = useState({ open: false, userId: null, username: '', email: '', role: 'user', fullName: '' })
  const [currentTime, setCurrentTime] = useState(new Date())

  // Update current time every second for live countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(interval)
  }, [])
  
  // Search and filter states
  const [userSearch, setUserSearch] = useState('')
  const [classSearch, setClassSearch] = useState('')
  const [policySearch, setPolicySearch] = useState('')
  const [requestSearch, setRequestSearch] = useState('')
  const [activityFilter, setActivityFilter] = useState('all')

  // Policy templates
  const policyTemplates = {
    'exam-mode': {
      name: 'Exam Mode',
      mode: 'whitelist',
      description: 'Strict policy for exam periods - only educational sites allowed',
      whitelist: 'https://google.com\nhttps://wikipedia.org\nhttps://khanacademy.org',
      blacklist: '',
      categories: 'education\nresearch'
    },
    'study-time': {
      name: 'Study Time',
      mode: 'whitelist',
      description: 'Balanced policy for study sessions',
      whitelist: 'https://google.com\nhttps://youtube.com\nhttps://wikipedia.org',
      blacklist: 'https://facebook.com\nhttps://twitter.com\nhttps://instagram.com',
      categories: 'education\nresearch\nentertainment'
    },
    'break-time': {
      name: 'Break Time',
      mode: 'blacklist',
      description: 'Relaxed policy for break periods - blocks only inappropriate content',
      whitelist: '',
      blacklist: 'https://adult-sites.com',
      categories: 'entertainment\nsocial'
    },
    'full-access': {
      name: 'Full Access',
      mode: 'full',
      description: 'No restrictions - full internet access',
      whitelist: '',
      blacklist: '',
      categories: ''
    }
  }

  useEffect(() => {
    // Connect to WebSocket
    websocketService.connect()
    console.log('🔌 Connecting to WebSocket as admin...')
    
    // Emit admin join event
    websocketService.emitAdminJoin()
    console.log('📨 Emitted admin-join event')
    
    // Listen for request created events
    const handleRequestCreated = (data) => {
      console.log('📨 Request created event received:', data)
      showNotification('info', `New request from ${data.username || 'Unknown'}`)
      refetchPending()
      refetchAll()
    }
    
    // Listen for request approved events
    const handleRequestApproved = (data) => {
      console.log('✅ Request approved event received:', data)
      showNotification('success', 'Request approved successfully')
      refetchPending()
      refetchAll()
    }
    
    // Listen for request rejected events
    const handleRequestRejected = (data) => {
      console.log('❌ Request rejected event received:', data)
      showNotification('error', 'Request rejected')
      refetchPending()
      refetchAll()
    }
    
    // Listen for session expired events
    const handleSessionExpired = (data) => {
      console.log('⏰ Session expired event received:', data)
      showNotification('warning', 'Session has expired')
    }
    
    // Listen for generic notifications
    const handleNotification = (data) => {
      console.log('📢 Generic notification received:', data)
      showNotification(data.type || 'info', data.message || 'Notification')
    }
    
    // Register event listeners
    websocketService.onRequestCreated(handleRequestCreated)
    websocketService.onRequestApproved(handleRequestApproved)
    websocketService.onRequestRejected(handleRequestRejected)
    websocketService.onSessionExpired(handleSessionExpired)
    websocketService.on('notification', handleNotification)
    
    // Cleanup on unmount
    return () => {
      console.log('🧹 Cleaning up WebSocket listeners')
      websocketService.off('request-created')
      websocketService.off('request-approved')
      websocketService.off('request-rejected')
      websocketService.off('session-expired')
      websocketService.off('notification')
    }
  }, [refetchPending, refetchAll, showNotification])

  const handleApprove = async (requestId, duration) => {
    console.log('handleApprove called:', { requestId, duration })
    console.log('Duration type:', typeof duration)
    console.log('Duration value:', duration)
    try {
      await approveRequest.mutateAsync({ requestId, duration })
      showNotification('success', 'Request approved')
    } catch (err) {
      console.error('Error approving request:', err)
      showNotification('error', 'Failed to approve request')
    }
  }

  const handleReject = async (requestId, reason) => {
    try {
      await rejectRequest.mutateAsync({ requestId, reason })
      showNotification('success', 'Request rejected')
    } catch (err) {
      showNotification('error', 'Failed to reject request')
    }
  }

  const handleCreateClass = async () => {
    if (!createClassDialog.name.trim()) {
      showNotification('error', 'Class name is required')
      return
    }
    if (!createClassDialog.grade.trim()) {
      showNotification('error', 'Grade is required')
      return
    }
    try {
      await createClass.mutateAsync({
        name: createClassDialog.name,
        grade: createClassDialog.grade,
        room: createClassDialog.room
      })
      showNotification('success', 'Class created successfully')
      setCreateClassDialog({ open: false, name: '', grade: '', room: '' })
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to create class'
      showNotification('error', errorMessage)
    }
  }

  const handleDeleteClass = async (classId) => {
    try {
      await deleteClass.mutateAsync(classId)
      showNotification('success', 'Class deleted successfully')
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete class'
      showNotification('error', errorMessage)
    }
  }

  const handleCreatePolicy = async () => {
    if (!createPolicyDialog.name.trim()) {
      showNotification('error', 'Policy name is required')
      return
    }
    if (!createPolicyDialog.mode) {
      showNotification('error', 'Policy mode is required')
      return
    }
    try {
      await createPolicy.mutateAsync({
        name: createPolicyDialog.name,
        mode: createPolicyDialog.mode,
        description: createPolicyDialog.description,
        whitelist: createPolicyDialog.whitelist.split('\n').filter(url => url.trim()),
        blacklist: createPolicyDialog.blacklist.split('\n').filter(url => url.trim()),
        categories: createPolicyDialog.categories.split('\n').filter(cat => cat.trim())
      })
      showNotification('success', 'Policy created successfully')
      setCreatePolicyDialog({ open: false, name: '', mode: 'whitelist', description: '', whitelist: '', blacklist: '', categories: '' })
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to create policy'
      showNotification('error', errorMessage)
    }
  }

  const handleApplyTemplate = (templateKey) => {
    const template = policyTemplates[templateKey]
    if (template) {
      setCreatePolicyDialog({
        ...createPolicyDialog,
        name: template.name,
        mode: template.mode,
        description: template.description,
        whitelist: template.whitelist,
        blacklist: template.blacklist,
        categories: template.categories
      })
    }
  }

  const handleDuplicatePolicy = (policy) => {
    setCreatePolicyDialog({
      open: true,
      name: `${policy.name} (Copy)`,
      mode: policy.mode,
      description: policy.description,
      whitelist: Array.isArray(policy.whitelist) ? policy.whitelist.join('\n') : '',
      blacklist: Array.isArray(policy.blacklist) ? policy.blacklist.join('\n') : '',
      categories: Array.isArray(policy.categories) ? policy.categories.join('\n') : ''
    })
  }

  const handlePreviewPolicy = (policy) => {
    setPreviewPolicyDialog({ open: true, policy })
  }

  const handleDeletePolicy = async (policyId) => {
    try {
      await deletePolicy.mutateAsync(policyId)
      showNotification('success', 'Policy deleted successfully')
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete policy'
      showNotification('error', errorMessage)
    }
  }

  const handleEditPolicy = (policy) => {
    setEditPolicyDialog({
      open: true,
      policyId: policy.id,
      name: policy.name || '',
      mode: policy.mode || 'whitelist',
      description: policy.description || '',
      whitelist: Array.isArray(policy.whitelist) ? policy.whitelist.join('\n') : '',
      blacklist: Array.isArray(policy.blacklist) ? policy.blacklist.join('\n') : '',
      categories: Array.isArray(policy.categories) ? policy.categories.join('\n') : ''
    })
  }

  const handleUpdatePolicy = async () => {
    if (!editPolicyDialog.name.trim()) {
      showNotification('error', 'Policy name is required')
      return
    }
    if (!editPolicyDialog.mode) {
      showNotification('error', 'Policy mode is required')
      return
    }
    try {
      await updatePolicy.mutateAsync({
        policyId: editPolicyDialog.policyId,
        policyData: {
          name: editPolicyDialog.name,
          mode: editPolicyDialog.mode,
          description: editPolicyDialog.description,
          whitelist: editPolicyDialog.whitelist.split('\n').filter(url => url.trim()),
          blacklist: editPolicyDialog.blacklist.split('\n').filter(url => url.trim()),
          categories: editPolicyDialog.categories.split('\n').filter(cat => cat.trim())
        }
      })
      showNotification('success', 'Policy updated successfully')
      setEditPolicyDialog({ open: false, policyId: null, name: '', mode: 'whitelist', description: '', whitelist: '', blacklist: '', categories: '' })
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update policy'
      showNotification('error', errorMessage)
    }
  }

  const handleEnrollStudent = async () => {
    if (!enrollDialog.userId) {
      showNotification('error', 'Please select a student')
      return
    }
    if (!enrollDialog.classId) {
      showNotification('error', 'Class ID is required')
      return
    }
    try {
      await enrollStudent.mutateAsync({
        user_id: parseInt(enrollDialog.userId),
        class_id: enrollDialog.classId
      })
      showNotification('success', 'Student enrolled successfully')
      setEnrollDialog({ open: false, classId: null, userId: '' })
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to enroll student'
      showNotification('error', errorMessage)
    }
  }

  const handleBulkEnroll = async (classId, userIds) => {
    try {
      await Promise.all(
        userIds.map(userId => enrollStudent.mutateAsync({ user_id: userId, class_id }))
      )
      showNotification('success', `${userIds.length} students enrolled successfully`)
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to enroll students'
      showNotification('error', errorMessage)
    }
  }

  const handleRemoveEnrollment = async (enrollmentId) => {
    try {
      await removeEnrollment.mutateAsync(enrollmentId)
      showNotification('success', 'Student removed successfully')
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to remove student'
      showNotification('error', errorMessage)
    }
  }

  const handleAssignPolicy = async (classId, policyId) => {
    try {
      await updateClass.mutateAsync({ classId, classData: { policy_id: policyId } })
      showNotification('success', 'Policy assigned successfully')
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to assign policy'
      showNotification('error', errorMessage)
    }
  }

  const handleBulkAssignPolicy = async (policyId, classIds) => {
    try {
      await Promise.all(
        classIds.map(classId => updateClass.mutateAsync({ classId, classData: { policy_id: policyId } }))
      )
      showNotification('success', `Policy assigned to ${classIds.length} classes successfully`)
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to assign policy to classes'
      showNotification('error', errorMessage)
    }
  }

  const handleExportPolicy = (policy) => {
    const policyData = {
      name: policy.name,
      mode: policy.mode,
      description: policy.description,
      whitelist: Array.isArray(policy.whitelist) ? policy.whitelist : [],
      blacklist: Array.isArray(policy.blacklist) ? policy.blacklist : [],
      categories: Array.isArray(policy.categories) ? policy.categories : []
    }
    const jsonContent = JSON.stringify(policyData, null, 2)
    const blob = new Blob([jsonContent], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${policy.name.replace(/\s+/g, '_')}_policy.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    showNotification('success', 'Policy exported successfully')
  }

  const handleImportPolicy = (event) => {
    const file = event.target.files[0]
    if (!file) return
    
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const policyData = JSON.parse(e.target.result)
        setCreatePolicyDialog({
          open: true,
          name: policyData.name || '',
          mode: policyData.mode || 'whitelist',
          description: policyData.description || '',
          whitelist: Array.isArray(policyData.whitelist) ? policyData.whitelist.join('\n') : '',
          blacklist: Array.isArray(policyData.blacklist) ? policyData.blacklist.join('\n') : '',
          categories: Array.isArray(policyData.categories) ? policyData.categories.join('\n') : ''
        })
        showNotification('success', 'Policy imported successfully')
      } catch (err) {
        showNotification('error', 'Failed to import policy: Invalid JSON format')
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  const handleCreateTimetable = async () => {
    console.log('=== handleCreateTimetable called ===');
    console.log('timetableDialog:', timetableDialog);

    if (!timetableDialog.classId) {
      showNotification('error', 'Class ID is required')
      return
    }
    if (!timetableDialog.dayOfWeek) {
      showNotification('error', 'Day of week is required')
      return
    }
    if (!timetableDialog.startTime) {
      showNotification('error', 'Start time is required')
      return
    }
    if (!timetableDialog.endTime) {
      showNotification('error', 'End time is required')
      return
    }
    if (timetableDialog.startTime >= timetableDialog.endTime) {
      showNotification('error', 'End time must be after start time')
      return
    }
    try {
      console.log('Creating timetable with data:', {
        class_id: timetableDialog.classId,
        day_of_week: timetableDialog.dayOfWeek,
        start_time: timetableDialog.startTime,
        end_time: timetableDialog.endTime,
        policy_id: timetableDialog.policyId ? parseInt(timetableDialog.policyId) : null
      });
      await createTimetable.mutateAsync({
        class_id: timetableDialog.classId,
        day_of_week: timetableDialog.dayOfWeek,
        start_time: timetableDialog.startTime,
        end_time: timetableDialog.endTime,
        policy_id: timetableDialog.policyId ? parseInt(timetableDialog.policyId) : null
      })
      showNotification('success', 'Timetable created successfully')
      setTimetableDialog({ open: false, classId: null, dayOfWeek: 'Monday', startTime: '', endTime: '', policyId: '' })
    } catch (err) {
      console.error('Error creating timetable:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to create timetable'
      showNotification('error', errorMessage)
    }
  }

  const handleDeleteTimetable = async (timetableId) => {
    try {
      await deleteTimetable.mutateAsync(timetableId)
      showNotification('success', 'Timetable deleted successfully')
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete timetable'
      showNotification('error', errorMessage)
    }
  }

  const handleCreateUser = async () => {
    if (!createUserDialog.username.trim()) {
      showNotification('error', 'Username is required')
      return
    }
    if (!createUserDialog.email.trim()) {
      showNotification('error', 'Email is required')
      return
    }
    if (!createUserDialog.email.includes('@')) {
      showNotification('error', 'Invalid email format')
      return
    }
    if (!createUserDialog.password.trim()) {
      showNotification('error', 'Password is required')
      return
    }
    if (createUserDialog.password.length < 6) {
      showNotification('error', 'Password must be at least 6 characters')
      return
    }
    if (!createUserDialog.role) {
      showNotification('error', 'Role is required')
      return
    }
    try {
      await createUser.mutateAsync({
        username: createUserDialog.username,
        email: createUserDialog.email,
        password: createUserDialog.password,
        role: createUserDialog.role,
        full_name: createUserDialog.fullName
      })
      showNotification('success', 'User created successfully')
      setCreateUserDialog({ open: false, username: '', email: '', password: '', role: 'user', fullName: '' })
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to create user'
      showNotification('error', errorMessage)
    }
  }

  const handleEditUser = (user) => {
    setEditUserDialog({
      open: true,
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role.toLowerCase(),
      fullName: user.full_name || ''
    })
  }

  const handleUpdateUser = async () => {
    if (!editUserDialog.username.trim()) {
      showNotification('error', 'Username is required')
      return
    }
    if (!editUserDialog.email.trim()) {
      showNotification('error', 'Email is required')
      return
    }
    if (!editUserDialog.email.includes('@')) {
      showNotification('error', 'Invalid email format')
      return
    }
    if (!editUserDialog.role) {
      showNotification('error', 'Role is required')
      return
    }
    try {
      await updateUser.mutateAsync({
        userId: editUserDialog.userId,
        userData: {
          username: editUserDialog.username,
          email: editUserDialog.email,
          role: editUserDialog.role,
          full_name: editUserDialog.fullName
        }
      })
      showNotification('success', 'User updated successfully')
      setEditUserDialog({ open: false, userId: null, username: '', email: '', role: 'user', fullName: '' })
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update user'
      showNotification('error', errorMessage)
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    try {
      await deleteUser.mutateAsync(userId)
      showNotification('success', 'User deleted successfully')
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete user'
      showNotification('error', errorMessage)
    }
  }

  const handleBulkApprove = async () => {
    if (selectedRequests.length === 0) return
    try {
      await Promise.all(
        selectedRequests.map(id => {
          const request = pendingRequests.find(r => r.id === id)
          return approveRequest.mutateAsync({ requestId: id, duration: request?.duration || 30 })
        })
      )
      showNotification('success', `${selectedRequests.length} requests approved`)
      setSelectedRequests([])
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to approve requests'
      showNotification('error', errorMessage)
    }
  }

  const handleBulkReject = async () => {
    if (selectedRequests.length === 0) return
    try {
      await Promise.all(
        selectedRequests.map(id => rejectRequest.mutateAsync({ requestId: id, reason: 'Bulk reject' }))
      )
      showNotification('success', `${selectedRequests.length} requests rejected`)
      setSelectedRequests([])
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to reject requests'
      showNotification('error', errorMessage)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-5 h-5" />
      case 'rejected': return <XCircle className="w-5 h-5" />
      default: return <AlertCircle className="w-5 h-5" />
    }
  }

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'approved': return 'success'
      case 'rejected': return 'danger'
      default: return 'warning'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'text-emerald-400'
      case 'rejected': return 'text-red-400'
      default: return 'text-amber-400'
    }
  }

  const formatTimeRemaining = (expiresAt) => {
    const now = currentTime
    const expires = new Date(expiresAt)
    const diff = expires - now
    if (diff <= 0) return 'Expired'
    const minutes = Math.floor(diff / 60000)
    const seconds = Math.floor((diff % 60000) / 1000)
    return `${minutes}m ${seconds}s`
  }

  const exportRequests = async () => {
    try {
      const response = await axios.get('/api/admin/export/requests', {
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'requests.csv')
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      console.error('Error exporting requests:', err)
    }
  }

  const exportSessions = async () => {
    try {
      const response = await axios.get('/api/admin/export/sessions', {
        responseType: 'blob'
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'sessions.csv')
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      console.error('Error exporting sessions:', err)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#0e0f11', fontFamily: '"Outfit", sans-serif' }}>
      
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        style={{
          width: '280px',
          background: '#16171a',
          borderRight: '1px solid #282930',
          padding: '24px',
          position: 'relative',
          zIndex: 10
        }}
      >
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: '#f97316',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(249,115,22,0.35)'
            }}>
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '20px', height: '20px', stroke: '#fff' }}>
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
            </div>
            <motion.h1
              style={{ fontSize: '24px', fontWeight: 800, color: '#f0efed', letterSpacing: '-0.5px' }}
              whileHover={{ scale: 1.05 }}
            >
              Edu<span style={{ color: '#f97316' }}>Net</span>
            </motion.h1>
          </div>
          <p style={{ fontSize: '13px', color: '#9a9894' }}>Panneau administrateur</p>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[
            { id: 'pending', icon: LayoutList, label: 'Demandes en attente', count: pendingRequests.length },
            { id: 'history', icon: History, label: 'Historique des demandes' },
            { id: 'sessions', icon: LinkIcon, label: 'Sessions actives' },
            { id: 'statistics', icon: BarChart3, label: 'Statistiques' },
            { id: 'logs', icon: FileText, label: 'Journal d\'activité' },
            { id: 'users', icon: User, label: 'Gestion des utilisateurs' },
            { id: 'classes', icon: Users, label: 'Gestion des classes' },
            { id: 'policies', icon: Shield, label: 'Politiques' },
            { id: 'profile', icon: User, label: 'Mon profil', action: () => navigate('/profile') },
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => tab.action ? tab.action() : setActiveTab(tab.id)}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: activeTab === tab.id ? 'rgba(249,115,22,0.10)' : 'transparent',
                border: activeTab === tab.id ? '1px solid rgba(249,115,22,0.3)' : '1px solid transparent',
                borderRadius: '8px',
                color: activeTab === tab.id ? '#f97316' : '#9a9894',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transition: 'all 0.18s',
                textAlign: 'left'
              }}
            >
              <tab.icon style={{ width: '16px', height: '16px' }} />
              <span style={{ flex: 1 }}>{tab.label}</span>
              {tab.count > 0 && (
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '100px',
                  fontSize: '11px',
                  fontWeight: 600,
                  background: '#f97316',
                  color: '#fff'
                }}>
                  {tab.count}
                </span>
              )}
            </motion.button>
          ))}
        </nav>

        <div style={{ position: 'absolute', bottom: '24px', left: '24px', right: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/dashboard')}
            style={{
              width: '100%',
              padding: '12px 16px',
              background: 'transparent',
              border: '1px solid #32333a',
              borderRadius: '8px',
              color: '#9a9894',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              transition: 'all 0.18s'
            }}
          >
            <User style={{ width: '16px', height: '16px' }} />
            <span>Vue utilisateur</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={logout}
            style={{
              width: '100%',
              padding: '12px 16px',
              background: 'transparent',
              border: '1px solid #32333a',
              borderRadius: '8px',
              color: '#ef4444',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              transition: 'all 0.18s'
            }}
          >
            <LogOut style={{ width: '16px', height: '16px' }} />
            <span>Déconnexion</span>
          </motion.button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '32px 40px 80px', position: 'relative', zIndex: 10 }}>
        {/* Header */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}
        >
          <div>
            <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#f0efed', letterSpacing: '-1px', marginBottom: '8px' }}>
              Tableau de bord
            </h2>
            <p style={{ fontSize: '15px', color: '#9a9894' }}>Gérez les demandes d'accès et les sessions</p>
          </div>
          <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div>
              <p style={{ color: '#f0efed', fontSize: '14px', fontWeight: 500 }}>Bienvenue, {user?.username}</p>
              <p style={{ color: '#f97316', fontSize: '12px', fontWeight: 600 }}>Administrateur</p>
            </div>
          </div>
        </motion.header>

        {/* Notification */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              style={{
                position: 'fixed',
                top: '24px',
                right: '24px',
                zIndex: 50,
                padding: '15px 22px',
                borderRadius: '13px',
                pointerEvents: 'none',
                background: notification.type === 'success' ? 'rgba(74,222,128,0.10)' : 'rgba(239,68,68,0.10)',
                border: notification.type === 'success' ? '1px solid rgba(74,222,128,0.2)' : '1px solid rgba(239,68,68,0.2)',
                color: notification.type === 'success' ? '#4ade80' : '#ef4444',
                fontSize: '14px',
                fontWeight: 500,
                boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
              }}
            >
              {notification.message}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'pending' && (
            <motion.div
              key="pending"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="saas-form-card" style={{ animation: 'none', opacity: 1, transform: 'none' }}>
                <div className="saas-form-card-head">
                  <div className="saas-head-icon">
                    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                  </div>
                  <div>
                    <div className="saas-head-eyebrow">Demandes</div>
                    <div className="saas-head-title">Demandes en attente</div>
                  </div>
                </div>

                <div className="saas-form-body">
                  {selectedRequests.length > 0 && (
                    <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                      <button
                        onClick={handleBulkApprove}
                        className="saas-btn-primary"
                        style={{ flex: 1 }}
                      >
                        Approuver tout ({selectedRequests.length})
                      </button>
                      <button
                        onClick={handleBulkReject}
                        className="saas-btn-secondary"
                        style={{ flex: 1 }}
                      >
                        Rejeter tout ({selectedRequests.length})
                      </button>
                    </div>
                  )}

                  {pendingLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#9a9894' }}>
                      Chargement...
                    </div>
                  ) : pendingRequests.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#9a9894' }}>
                      <LayoutList style={{ width: '64px', height: '64px', margin: '0 auto 16px', opacity: 0.5 }} />
                      <p>Aucune demande en attente</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {pendingRequests.map((request, index) => (
                        <motion.div
                          key={request.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          style={{
                            background: '#1d1e22',
                            border: '1px solid #32333a',
                            borderRadius: '11px',
                            padding: '16px'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'start', gap: '12px', flex: 1 }}>
                              <input
                                type="checkbox"
                                checked={selectedRequests.includes(request.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedRequests([...selectedRequests, request.id])
                                  } else {
                                    setSelectedRequests(selectedRequests.filter(id => id !== request.id))
                                  }
                                }}
                                style={{ marginTop: '4px' }}
                              />
                              <div>
                                <div style={{ fontSize: '14px', fontWeight: 500, color: '#f0efed', marginBottom: '4px' }}>
                                  {request.website_url}
                                </div>
                                <div style={{ fontSize: '12px', color: '#9a9894', marginBottom: '2px' }}>
                                  Utilisateur: {request.username}
                                </div>
                                <div style={{ fontSize: '12px', color: '#9a9894', marginBottom: '2px' }}>
                                  {request.reason}
                                </div>
                                <div style={{ fontSize: '11px', color: '#55534f' }}>
                                  Durée: {request.duration} min | {new Date(request.created_at).toLocaleString('fr-FR')}
                                </div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button
                                onClick={() => handleApprove(request.id, request.duration)}
                                style={{
                                  padding: '8px 12px',
                                  background: 'rgba(74,222,128,0.10)',
                                  border: '1px solid rgba(74,222,128,0.2)',
                                  borderRadius: '8px',
                                  color: '#4ade80',
                                  fontSize: '12px',
                                  fontWeight: 500,
                                  cursor: 'pointer',
                                  transition: 'all 0.18s'
                                }}
                              >
                                Approuver
                              </button>
                              <button
                                onClick={() => handleReject(request.id)}
                                style={{
                                  padding: '8px 12px',
                                  background: 'rgba(239,68,68,0.10)',
                                  border: '1px solid rgba(239,68,68,0.2)',
                                  borderRadius: '8px',
                                  color: '#ef4444',
                                  fontSize: '12px',
                                  fontWeight: 500,
                                  cursor: 'pointer',
                                  transition: 'all 0.18s'
                                }}
                              >
                                Rejeter
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Request History */}
          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <motion.h3
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-2xl font-bold"
                  >
                    Request History
                  </motion.h3>
                  <GlassButton
                    variant="secondary"
                    onClick={exportRequests}
                    icon={Download}
                  >
                    Export CSV
                  </GlassButton>
                </div>
                {allRequestsLoading ? (
                  <TableSkeleton rows={5} />
                ) : allRequests.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <History className="w-16 h-16 mx-auto text-slate-500 mb-4" />
                    <p className="text-slate-400">No requests yet</p>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    {allRequests.map((request, index) => (
                      <motion.div
                        key={request.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="glass rounded-xl p-4"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold">{request.website_url}</h4>
                            <p className="text-slate-400 text-sm">User: {request.username}</p>
                            <p className="text-slate-500 text-xs mt-1">
                              {new Date(request.created_at).toLocaleString()}
                            </p>
                          </div>
                          <Badge variant={getStatusBadgeVariant(request.status)}>
                            {getStatusIcon(request.status)}
                            <span className="ml-1">{request.status.toUpperCase()}</span>
                          </Badge>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </motion.div>
          )}

          {/* Active Sessions */}
          {activeTab === 'sessions' && (
            <motion.div
              key="sessions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <motion.h3
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-2xl font-bold"
                    >
                      Active Sessions
                    </motion.h3>
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-primary text-sm font-semibold"
                    >
                      {activeSessions.length} Active
                    </motion.span>
                  </div>
                  <GlassButton
                    variant="secondary"
                    onClick={exportSessions}
                    icon={Download}
                  >
                    Export CSV
                  </GlassButton>
                </div>
                {sessionsLoading ? (
                  <TableSkeleton rows={6} />
                ) : activeSessions.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <LinkIcon className="w-16 h-16 mx-auto text-slate-500 mb-4" />
                    <p className="text-slate-400 text-lg">No active sessions</p>
                    <p className="text-slate-500 text-sm mt-2">Approved requests will appear here</p>
                  </motion.div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {activeSessions.map((session, index) => (
                      <motion.div
                        key={session.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass rounded-xl p-5 border border-indigo-500/30 hover:border-indigo-500/60 transition-all duration-300 card-hover"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h4 className="font-semibold text-lg text-indigo-500 truncate">{session.website_url}</h4>
                            <p className="text-slate-400 text-sm mt-1">User: {session.username}</p>
                            <p className="text-slate-400 text-xs mt-1">
                              Started: {new Date(session.created_at).toLocaleTimeString()}
                            </p>
                          </div>
                          <div className="bg-indigo-500/20 rounded-lg p-2">
                            <Globe className="w-6 h-6 text-indigo-500" />
                          </div>
                        </div>
                        
                        <div className="bg-slate-800/50 rounded-lg p-4 mb-4">
                          <p className="text-slate-400 text-xs mb-2">Time Remaining</p>
                          <div className="text-3xl font-bold text-indigo-500 text-center">
                            {formatTimeRemaining(session.expires_at)}
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-2 mt-2">
                            <motion.div 
                              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full"
                              animate={{
                                width: `${Math.max(0, Math.min(100, (new Date(session.expires_at) - new Date()) / (30 * 60 * 1000) * 100))}%`
                              }}
                              transition={{ duration: 1 }}
                            />
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <GlassButton
                            onClick={() => {
                              console.log('Opening session:', session.id)
                              console.log('Session data:', session)
                              console.log('Website URL:', session.website_url)
                              if (session.website_url) {
                                window.open(session.website_url, '_blank')
                              } else {
                                showNotification('error', 'No website URL found')
                              }
                            }}
                            className="flex-1"
                            icon={Globe}
                          >
                            Open
                          </GlassButton>
                          <GlassButton
                            variant="danger"
                            onClick={async () => {
                              if (confirm('Terminate this session?')) {
                                try {
                                  console.log('Terminating session:', session.id)
                                  console.log('Session data:', session)
                                  const response = await requestsService.terminateSession(session.id)
                                  console.log('Delete response:', response)
                                  showNotification('success', 'Session terminated')
                                  refetchSessions()
                                } catch (err) {
                                  console.error('Error terminating session:', err)
                                  console.error('Error response:', err.response?.data)
                                  showNotification('error', 'Failed to terminate session')
                                }
                              }
                            }}
                            icon={Trash2}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </motion.div>
          )}

          {/* Statistics */}
          {activeTab === 'statistics' && (
            <motion.div
              key="statistics"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Statistics />
            </motion.div>
          )}

          {/* Activity Logs */}
          {activeTab === 'logs' && (
            <motion.div
              key="logs"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-6 md:p-8">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                  <motion.h3
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-2xl font-bold"
                  >
                    Activity Logs
                  </motion.h3>
                  <div className="flex gap-2">
                    <select
                      value={activityFilter}
                      onChange={(e) => setActivityFilter(e.target.value)}
                      className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
                    >
                      <option value="all">All Activities</option>
                      <option value="user_created">User Created</option>
                      <option value="user_updated">User Updated</option>
                      <option value="user_deleted">User Deleted</option>
                      <option value="class_created">Class Created</option>
                      <option value="policy_created">Policy Created</option>
                      <option value="request_approved">Request Approved</option>
                      <option value="request_rejected">Request Rejected</option>
                    </select>
                    <GlassButton
                      variant="secondary"
                      onClick={() => {
                        const filteredLogs = activityLogs.filter(log => 
                          activityFilter === 'all' || log.action === activityFilter
                        )
                        const csvContent = "data:text/csv;charset=utf-8," 
                          + "Username,Action,Timestamp\n"
                          + filteredLogs.map(log => 
                            `${log.username},${log.action},${new Date(log.created_at).toLocaleString()}`
                          ).join("\n")
                        const encodedUri = encodeURI(csvContent)
                        const link = document.createElement("a")
                        link.setAttribute("href", encodedUri)
                        link.setAttribute("download", "activity_logs.csv")
                        document.body.appendChild(link)
                        link.click()
                        document.body.removeChild(link)
                      }}
                      icon={Download}
                    >
                      Export CSV
                    </GlassButton>
                  </div>
                </div>
                {logsLoading ? (
                  <ListSkeleton items={10} />
                ) : activityLogs.filter(log => 
                  activityFilter === 'all' || log.action === activityFilter
                ).length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <FileText className="w-16 h-16 mx-auto text-slate-500 mb-4" />
                    <p className="text-slate-400">No activity logs found</p>
                  </motion.div>
                ) : (
                  <div className="space-y-3">
                    {activityLogs.filter(log => 
                      activityFilter === 'all' || log.action === activityFilter
                    ).map((log, index) => (
                      <motion.div
                        key={log.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="glass rounded-lg p-3 border border-white/10"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-indigo-500 font-semibold">{log.username}</span>
                            <Badge variant="info" className="ml-2">
                              {log.action.replace(/_/g, ' ').toUpperCase()}
                            </Badge>
                            <p className="text-slate-500 text-xs mt-1">
                              {new Date(log.created_at).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </motion.div>
          )}

          {/* Users Management Tab */}
          {activeTab === 'users' && (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <motion.h3
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-2xl font-bold"
                  >
                    Users Management
                  </motion.h3>
                  <GlassButton
                    onClick={() => setCreateUserDialog({ ...createUserDialog, open: true })}
                    icon={Plus}
                  >
                    Create User
                  </GlassButton>
                </div>
                <div className="mb-4">
                  <GlassInput
                    placeholder="Search users by name or email..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                  />
                </div>
                {usersLoading ? (
                  <TableSkeleton rows={5} />
                ) : users.filter(u => 
                  u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
                  u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
                  (u.full_name && u.full_name.toLowerCase().includes(userSearch.toLowerCase()))
                ).length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <User className="w-16 h-16 mx-auto text-slate-500 mb-4" />
                    <p className="text-slate-400">No users found</p>
                  </motion.div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {users.filter(u => 
                      u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
                      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
                      (u.full_name && u.full_name.toLowerCase().includes(userSearch.toLowerCase()))
                    ).map((user, index) => (
                      <motion.div
                        key={user.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="glass rounded-xl p-4 border border-white/10 card-hover"
                      >
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-3">
                          <div>
                            <h4 className="font-bold text-lg text-indigo-500">{user.username}</h4>
                            <p className="text-slate-400 text-sm">{user.email}</p>
                            {user.full_name && (
                              <p className="text-slate-400 text-sm">Name: {user.full_name}</p>
                            )}
                            <Badge variant={user.role.toLowerCase() === 'admin' ? 'success' : user.role.toLowerCase() === 'teacher' ? 'warning' : 'info'} className="mt-2">
                              {user.role.toUpperCase()}
                            </Badge>
                          </div>
                          <div className="flex gap-2">
                            <GlassButton
                              size="sm"
                              variant="secondary"
                              onClick={() => handleEditUser(user)}
                            >
                              Edit
                            </GlassButton>
                            {user.id !== user?.id && (
                              <GlassButton
                                size="sm"
                                variant="danger"
                                onClick={() => handleDeleteUser(user.id)}
                              >
                                Delete
                              </GlassButton>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </motion.div>
          )}

          {/* Classes Management Tab */}
          {activeTab === 'classes' && (
              <motion.div
                key="classes"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <GlassCard className="p-6 md:p-8">
                  <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                    <motion.h3
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-2xl font-bold"
                    >
                      Classes Management
                    </motion.h3>
                    <GlassButton
                      onClick={() => setCreateClassDialog({ ...createClassDialog, open: true })}
                      icon={Plus}
                      className="w-full md:w-auto"
                    >
                      Create Class
                    </GlassButton>
                  </div>
                  <div className="mb-4">
                    <GlassInput
                      placeholder="Search classes by name or grade..."
                      value={classSearch}
                      onChange={(e) => setClassSearch(e.target.value)}
                    />
                  </div>
                  {classesLoading ? (
                    <TableSkeleton rows={5} />
                  ) : classes.filter(c => 
                    c.name.toLowerCase().includes(classSearch.toLowerCase()) ||
                    c.grade.toLowerCase().includes(classSearch.toLowerCase())
                  ).length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-12"
                    >
                      <Users className="w-16 h-16 mx-auto text-slate-500 mb-4" />
                      <p className="text-slate-400">No classes created yet</p>
                    </motion.div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {classes.filter(c => 
                        c.name.toLowerCase().includes(classSearch.toLowerCase()) ||
                        c.grade.toLowerCase().includes(classSearch.toLowerCase())
                      ).map((classData, index) => {
                        const classEnrollments = enrollments.filter(e => e.class_id === classData.id)
                        const enrolledStudents = classEnrollments.map(e => users.find(u => u.id === e.user_id)).filter(Boolean)
                        const classTimetables = timetables.filter(t => t.class_id === classData.id)
                        
                        return (
                          <motion.div
                            key={classData.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="glass rounded-xl p-4 border border-white/10 card-hover"
                          >
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h4 className="font-bold text-lg text-indigo-500">{classData.name}</h4>
                                <p className="text-slate-400 text-sm">Grade: {classData.grade}</p>
                                {classData.room && (
                                  <p className="text-slate-400 text-sm">Room: {classData.room}</p>
                                )}
                                <p className="text-slate-400 text-sm mt-2">
                                  Students: {enrolledStudents.length} | Timetables: {classTimetables.length}
                                </p>
                              </div>
                              <Badge variant="success">
                                <CheckCircle className="w-4 h-4" />
                                <span className="ml-1">ACTIVE</span>
                              </Badge>
                            </div>
                            
                            {enrolledStudents.length > 0 && (
                              <div className="mt-3 p-3 bg-slate-800/50 rounded-lg">
                                <p className="text-xs text-slate-400 mb-2">Enrolled Students:</p>
                                <div className="flex flex-wrap gap-2">
                                  {enrolledStudents.map(student => (
                                    <Badge key={student.id} variant="info" className="text-xs">
                                      {student.username}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {classTimetables.length > 0 && (
                              <div className="mt-3 p-3 bg-slate-800/50 rounded-lg">
                                <p className="text-xs text-slate-400 mb-2">Timetables:</p>
                                <div className="space-y-1">
                                  {classTimetables.map(timetable => (
                                    <div key={timetable.id} className="text-xs text-slate-300 flex items-center gap-2">
                                      <Badge variant="warning" className="text-xs">{timetable.day_of_week}</Badge>
                                      <span>{timetable.start_time} - {timetable.end_time}</span>
                                      {timetable.policy_id && (
                                        <Badge variant="info" className="text-xs">
                                          {policies.find(p => p.id === timetable.policy_id)?.name || 'Policy'}
                                        </Badge>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            <div className="flex gap-2 mt-3">
                              <GlassButton
                                size="sm"
                                variant="secondary"
                                onClick={() => setEnrollDialog({ open: true, classId: classData.id, userId: '' })}
                              >
                                <Users className="w-4 h-4 mr-1" />
                                Enroll
                              </GlassButton>
                              <GlassButton
                                size="sm"
                                variant="secondary"
                                onClick={() => setBulkEnrollDialog({ open: true, classId: classData.id, selectedUsers: [] })}
                              >
                                <Users className="w-4 h-4 mr-1" />
                                Bulk Enroll
                              </GlassButton>
                              <GlassButton
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                  console.log('=== Add Timetable button clicked ===');
                                  console.log('classData.id:', classData.id);
                                  setTimetableDialog({ open: true, classId: classData.id, dayOfWeek: 'Monday', startTime: '', endTime: '', policyId: '' });
                                }}
                              >
                                <Calendar className="w-4 h-4 mr-1" />
                                Add Timetable
                              </GlassButton>
                              <select
                                value={classData.policy_id || ''}
                                onChange={(e) => handleAssignPolicy(classData.id, e.target.value ? parseInt(e.target.value) : null)}
                                className="text-sm bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                              >
                                <option value="">Assign Policy</option>
                                {policies.map(policy => (
                                  <option key={policy.id} value={policy.id}>{policy.name}</option>
                                ))}
                              </select>
                            </div>
                          </motion.div>
                        )
                      })}
                    </div>
                  )}
                </GlassCard>
              </motion.div>
            )}

          {/* Policies Tab */}
          {activeTab === 'policies' && (
              <motion.div
                key="policies"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <GlassCard className="p-8">
                  <div className="flex justify-between items-center mb-6">
                    <motion.h3
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-2xl font-bold"
                    >
                      Internet Policies
                    </motion.h3>
                    <div className="flex gap-2">
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleImportPolicy}
                        className="hidden"
                        id="import-policy-input"
                      />
                      <GlassButton
                        variant="secondary"
                        onClick={() => document.getElementById('import-policy-input').click()}
                      >
                        Import Policy
                      </GlassButton>
                      <GlassButton
                        variant="secondary"
                        onClick={() => setBulkAssignPolicyDialog({ open: true, policyId: null, selectedClasses: [] })}
                      >
                        Bulk Assign
                      </GlassButton>
                      <GlassButton
                        onClick={() => setCreatePolicyDialog({ ...createPolicyDialog, open: true })}
                        icon={Plus}
                      >
                        Create Policy
                      </GlassButton>
                    </div>
                  </div>
                  <div className="mb-4">
                    <GlassInput
                      placeholder="Search policies by name or description..."
                      value={policySearch}
                      onChange={(e) => setPolicySearch(e.target.value)}
                    />
                  </div>
                  {policiesLoading ? (
                    <TableSkeleton rows={5} />
                  ) : policies.filter(p => 
                    p.name.toLowerCase().includes(policySearch.toLowerCase()) ||
                    p.description.toLowerCase().includes(policySearch.toLowerCase())
                  ).length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-12"
                    >
                      <Shield className="w-16 h-16 mx-auto text-slate-500 mb-4" />
                      <p className="text-slate-400">No policies created yet</p>
                    </motion.div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {policies.filter(p => 
                        p.name.toLowerCase().includes(policySearch.toLowerCase()) ||
                        p.description.toLowerCase().includes(policySearch.toLowerCase())
                      ).map((policy, index) => (
                        <motion.div
                          key={policy.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="glass rounded-xl p-4 border border-white/10 card-hover"
                        >
                          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-3">
                            <div>
                              <h4 className="font-bold text-lg text-indigo-500">{policy.name}</h4>
                              <p className="text-slate-400 text-sm">{policy.description}</p>
                              <Badge variant="info" className="mt-2">
                                {policy.mode.toUpperCase()}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <GlassButton
                                variant="secondary"
                                size="sm"
                                onClick={() => handleExportPolicy(policy)}
                              >
                                Export
                              </GlassButton>
                              <GlassButton
                                variant="secondary"
                                size="sm"
                                onClick={() => handlePreviewPolicy(policy)}
                              >
                                Preview
                              </GlassButton>
                              <GlassButton
                                variant="secondary"
                                size="sm"
                                onClick={() => handleDuplicatePolicy(policy)}
                              >
                                Duplicate
                              </GlassButton>
                              <GlassButton
                                variant="secondary"
                                size="sm"
                                icon={Settings}
                                onClick={() => handleEditPolicy(policy)}
                              >
                                Edit
                              </GlassButton>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </GlassCard>
              </motion.div>
            )}
        </AnimatePresence>

        {/* Create Class Dialog */}
        <Modal
          isOpen={createClassDialog.open}
          onClose={() => setCreateClassDialog({ open: false, name: '', grade: '', room: '' })}
          title="Create New Class"
        >
          <div className="space-y-4">
            <GlassInput
              label="Class Name"
              value={createClassDialog.name}
              onChange={(e) => setCreateClassDialog({ ...createClassDialog, name: e.target.value })}
              placeholder="e.g., Class 10A"
            />
            <GlassInput
              label="Grade"
              value={createClassDialog.grade}
              onChange={(e) => setCreateClassDialog({ ...createClassDialog, grade: e.target.value })}
              placeholder="e.g., 10th Grade"
            />
            <GlassInput
              label="Room (Optional)"
              value={createClassDialog.room}
              onChange={(e) => setCreateClassDialog({ ...createClassDialog, room: e.target.value })}
              placeholder="e.g., Room 101"
            />
            <div className="flex gap-2">
              <GlassButton
                onClick={handleCreateClass}
                className="flex-1"
                disabled={createClass.isPending}
              >
                {createClass.isPending ? 'Creating...' : 'Create Class'}
              </GlassButton>
              <GlassButton
                variant="secondary"
                onClick={() => setCreateClassDialog({ open: false, name: '', grade: '', room: '' })}
                className="flex-1"
                disabled={createClass.isPending}
              >
                Cancel
              </GlassButton>
            </div>
          </div>
        </Modal>

        {/* Create Policy Dialog */}
        <Modal
          isOpen={createPolicyDialog.open}
          onClose={() => setCreatePolicyDialog({ open: false, name: '', mode: 'whitelist', description: '', whitelist: '', blacklist: '', categories: '' })}
          title="Create New Policy"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Quick Templates</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {Object.entries(policyTemplates).map(([key, template]) => (
                  <GlassButton
                    key={key}
                    variant="secondary"
                    size="sm"
                    onClick={() => handleApplyTemplate(key)}
                  >
                    {template.name}
                  </GlassButton>
                ))}
              </div>
            </div>
            <GlassInput
              label="Policy Name"
              value={createPolicyDialog.name}
              onChange={(e) => setCreatePolicyDialog({ ...createPolicyDialog, name: e.target.value })}
              placeholder="e.g., Exam Mode"
            />
            <GlassInput
              label="Description"
              value={createPolicyDialog.description}
              onChange={(e) => setCreatePolicyDialog({ ...createPolicyDialog, description: e.target.value })}
              placeholder="e.g., Policy for exam periods"
            />
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Policy Mode</label>
              <select
                value={createPolicyDialog.mode}
                onChange={(e) => setCreatePolicyDialog({ ...createPolicyDialog, mode: e.target.value })}
                className="input-field"
              >
                <option value="whitelist">Whitelist (Only allowed sites)</option>
                <option value="blacklist">Blacklist (Block specific sites)</option>
                <option value="restricted">Restricted (Educational only)</option>
                <option value="full">Full Access</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Whitelist URLs (one per line)</label>
              <textarea
                value={createPolicyDialog.whitelist}
                onChange={(e) => setCreatePolicyDialog({ ...createPolicyDialog, whitelist: e.target.value })}
                placeholder="https://example.com&#10;https://google.com"
                className="input-field min-h-[100px]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Blacklist URLs (one per line)</label>
              <textarea
                value={createPolicyDialog.blacklist}
                onChange={(e) => setCreatePolicyDialog({ ...createPolicyDialog, blacklist: e.target.value })}
                placeholder="https://facebook.com&#10;https://twitter.com"
                className="input-field min-h-[100px]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Categories (one per line)</label>
              <textarea
                value={createPolicyDialog.categories}
                onChange={(e) => setCreatePolicyDialog({ ...createPolicyDialog, categories: e.target.value })}
                placeholder="education&#10;research"
                className="input-field min-h-[80px]"
              />
            </div>
            <div className="flex gap-2">
              <GlassButton
                onClick={handleCreatePolicy}
                className="flex-1"
                disabled={createPolicy.isPending}
              >
                {createPolicy.isPending ? 'Creating...' : 'Create Policy'}
              </GlassButton>
              <GlassButton
                variant="secondary"
                onClick={() => setCreatePolicyDialog({ open: false, name: '', mode: 'whitelist', description: '', whitelist: '', blacklist: '', categories: '' })}
                className="flex-1"
                disabled={createPolicy.isPending}
              >
                Cancel
              </GlassButton>
            </div>
          </div>
        </Modal>

        {/* Edit Policy Dialog */}
        <Modal
          isOpen={editPolicyDialog.open}
          onClose={() => setEditPolicyDialog({ open: false, policyId: null, name: '', mode: 'whitelist', description: '', whitelist: '', blacklist: '', categories: '' })}
          title="Edit Policy"
        >
          <div className="space-y-4">
            <GlassInput
              label="Policy Name"
              value={editPolicyDialog.name}
              onChange={(e) => setEditPolicyDialog({ ...editPolicyDialog, name: e.target.value })}
              placeholder="e.g., Exam Mode"
            />
            <GlassInput
              label="Description"
              value={editPolicyDialog.description}
              onChange={(e) => setEditPolicyDialog({ ...editPolicyDialog, description: e.target.value })}
              placeholder="e.g., Policy for exam periods"
            />
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Policy Mode</label>
              <select
                value={editPolicyDialog.mode}
                onChange={(e) => setEditPolicyDialog({ ...editPolicyDialog, mode: e.target.value })}
                className="input-field"
              >
                <option value="whitelist">Whitelist (Only allowed sites)</option>
                <option value="blacklist">Blacklist (Block specific sites)</option>
                <option value="restricted">Restricted (Educational only)</option>
                <option value="full">Full Access</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Whitelist URLs (one per line)</label>
              <textarea
                value={editPolicyDialog.whitelist}
                onChange={(e) => setEditPolicyDialog({ ...editPolicyDialog, whitelist: e.target.value })}
                placeholder="https://example.com&#10;https://google.com"
                className="input-field min-h-[100px]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Blacklist URLs (one per line)</label>
              <textarea
                value={editPolicyDialog.blacklist}
                onChange={(e) => setEditPolicyDialog({ ...editPolicyDialog, blacklist: e.target.value })}
                placeholder="https://facebook.com&#10;https://twitter.com"
                className="input-field min-h-[100px]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Categories (one per line)</label>
              <textarea
                value={editPolicyDialog.categories}
                onChange={(e) => setEditPolicyDialog({ ...editPolicyDialog, categories: e.target.value })}
                placeholder="education&#10;research"
                className="input-field min-h-[80px]"
              />
            </div>
            <div className="flex gap-2">
              <GlassButton
                onClick={handleUpdatePolicy}
                className="flex-1"
                disabled={updatePolicy.isPending}
              >
                {updatePolicy.isPending ? 'Updating...' : 'Update Policy'}
              </GlassButton>
              <GlassButton
                variant="secondary"
                onClick={() => setEditPolicyDialog({ open: false, policyId: null, name: '', mode: 'whitelist', description: '', whitelist: '', blacklist: '', categories: '' })}
                className="flex-1"
                disabled={updatePolicy.isPending}
              >
                Cancel
              </GlassButton>
            </div>
          </div>
        </Modal>

        {/* Preview Policy Dialog */}
        <Modal
          isOpen={previewPolicyDialog.open}
          onClose={() => setPreviewPolicyDialog({ open: false, policy: null })}
          title="Policy Preview"
        >
          {previewPolicyDialog.policy && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Policy Name</label>
                <p className="text-white font-semibold">{previewPolicyDialog.policy.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                <p className="text-slate-300">{previewPolicyDialog.policy.description}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Mode</label>
                <Badge variant="info">{previewPolicyDialog.policy.mode.toUpperCase()}</Badge>
              </div>
              {previewPolicyDialog.policy.whitelist && previewPolicyDialog.policy.whitelist.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Whitelist URLs</label>
                  <div className="bg-slate-800/50 rounded-lg p-3 max-h-40 overflow-y-auto">
                    {Array.isArray(previewPolicyDialog.policy.whitelist) ? (
                      previewPolicyDialog.policy.whitelist.map((url, index) => (
                        <div key={index} className="text-green-400 text-sm">✓ {url}</div>
                      ))
                    ) : (
                      <div className="text-green-400 text-sm">✓ {previewPolicyDialog.policy.whitelist}</div>
                    )}
                  </div>
                </div>
              )}
              {previewPolicyDialog.policy.blacklist && previewPolicyDialog.policy.blacklist.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Blacklist URLs</label>
                  <div className="bg-slate-800/50 rounded-lg p-3 max-h-40 overflow-y-auto">
                    {Array.isArray(previewPolicyDialog.policy.blacklist) ? (
                      previewPolicyDialog.policy.blacklist.map((url, index) => (
                        <div key={index} className="text-red-400 text-sm">✗ {url}</div>
                      ))
                    ) : (
                      <div className="text-red-400 text-sm">✗ {previewPolicyDialog.policy.blacklist}</div>
                    )}
                  </div>
                </div>
              )}
              {previewPolicyDialog.policy.categories && previewPolicyDialog.policy.categories.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Categories</label>
                  <div className="flex flex-wrap gap-2">
                    {Array.isArray(previewPolicyDialog.policy.categories) ? (
                      previewPolicyDialog.policy.categories.map((cat, index) => (
                        <Badge key={index} variant="warning">{cat}</Badge>
                      ))
                    ) : (
                      <Badge variant="warning">{previewPolicyDialog.policy.categories}</Badge>
                    )}
                  </div>
                </div>
              )}
              <div className="flex gap-2">
                <GlassButton
                  variant="secondary"
                  onClick={() => setPreviewPolicyDialog({ open: false, policy: null })}
                  className="flex-1"
                >
                  Close
                </GlassButton>
              </div>
            </div>
          )}
        </Modal>

        {/* Create User Dialog */}
        <Modal
          isOpen={createUserDialog.open}
          onClose={() => setCreateUserDialog({ open: false, username: '', email: '', password: '', role: 'user', fullName: '' })}
          title="Create New User"
        >
          <div className="space-y-4">
            <GlassInput
              label="Username"
              value={createUserDialog.username}
              onChange={(e) => setCreateUserDialog({ ...createUserDialog, username: e.target.value })}
              placeholder="Enter username"
            />
            <GlassInput
              label="Email"
              value={createUserDialog.email}
              onChange={(e) => setCreateUserDialog({ ...createUserDialog, email: e.target.value })}
              placeholder="Enter email"
              type="email"
            />
            <GlassInput
              label="Password"
              value={createUserDialog.password}
              onChange={(e) => setCreateUserDialog({ ...createUserDialog, password: e.target.value })}
              placeholder="Enter password"
              type="password"
            />
            <GlassInput
              label="Full Name (Optional)"
              value={createUserDialog.fullName}
              onChange={(e) => setCreateUserDialog({ ...createUserDialog, fullName: e.target.value })}
              placeholder="Enter full name"
            />
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Role</label>
              <select
                value={createUserDialog.role}
                onChange={(e) => setCreateUserDialog({ ...createUserDialog, role: e.target.value })}
                className="input-field"
              >
                <option value="user">User/Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="flex gap-2">
              <GlassButton
                onClick={handleCreateUser}
                className="flex-1"
                disabled={createUser.isPending}
              >
                {createUser.isPending ? 'Creating...' : 'Create User'}
              </GlassButton>
              <GlassButton
                variant="secondary"
                onClick={() => setCreateUserDialog({ open: false, username: '', email: '', password: '', role: 'user', fullName: '' })}
                className="flex-1"
                disabled={createUser.isPending}
              >
                Cancel
              </GlassButton>
            </div>
          </div>
        </Modal>

        {/* Edit User Dialog */}
        <Modal
          isOpen={editUserDialog.open}
          onClose={() => setEditUserDialog({ open: false, userId: null, username: '', email: '', role: 'user', fullName: '' })}
          title="Edit User"
        >
          <div className="space-y-4">
            <GlassInput
              label="Username"
              value={editUserDialog.username}
              onChange={(e) => setEditUserDialog({ ...editUserDialog, username: e.target.value })}
              placeholder="Enter username"
            />
            <GlassInput
              label="Email"
              value={editUserDialog.email}
              onChange={(e) => setEditUserDialog({ ...editUserDialog, email: e.target.value })}
              placeholder="Enter email"
              type="email"
            />
            <GlassInput
              label="Full Name (Optional)"
              value={editUserDialog.fullName}
              onChange={(e) => setEditUserDialog({ ...editUserDialog, fullName: e.target.value })}
              placeholder="Enter full name"
            />
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Role</label>
              <select
                value={editUserDialog.role}
                onChange={(e) => setEditUserDialog({ ...editUserDialog, role: e.target.value })}
                className="input-field"
              >
                <option value="user">User/Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="flex gap-2">
              <GlassButton
                onClick={handleUpdateUser}
                className="flex-1"
                disabled={updateUser.isPending}
              >
                {updateUser.isPending ? 'Updating...' : 'Update User'}
              </GlassButton>
              <GlassButton
                variant="secondary"
                onClick={() => setEditUserDialog({ open: false, userId: null, username: '', email: '', role: 'user', fullName: '' })}
                className="flex-1"
                disabled={updateUser.isPending}
              >
                Cancel
              </GlassButton>
            </div>
          </div>
        </Modal>

        {/* Enroll Student/Teacher Dialog */}
        <Modal
          isOpen={enrollDialog.open}
          onClose={() => setEnrollDialog({ open: false, classId: null, userId: '' })}
          title="Enroll User in Class"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Select User</label>
              <select
                value={enrollDialog.userId}
                onChange={(e) => setEnrollDialog({ ...enrollDialog, userId: e.target.value })}
                className="input-field"
              >
                <option value="">Select a user</option>
                {users.filter(u => u.role.toLowerCase() === 'student' || u.role.toLowerCase() === 'teacher' || u.role.toLowerCase() === 'user').map(user => (
                  <option key={user.id} value={user.id}>
                    {user.username} (ID: {user.id}) - {user.role} - {user.email}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <GlassButton
                onClick={handleEnrollStudent}
                className="flex-1"
                disabled={!enrollDialog.userId || enrollStudent.isPending}
              >
                {enrollStudent.isPending ? 'Enrolling...' : 'Enroll User'}
              </GlassButton>
              <GlassButton
                variant="secondary"
                onClick={() => setEnrollDialog({ open: false, classId: null, userId: '' })}
                className="flex-1"
                disabled={enrollStudent.isPending}
              >
                Cancel
              </GlassButton>
            </div>
          </div>
        </Modal>

        {/* Bulk Enroll Users Dialog */}
        <Modal
          isOpen={bulkEnrollDialog.open}
          onClose={() => setBulkEnrollDialog({ open: false, classId: null, selectedUsers: [] })}
          title="Bulk Enroll Users"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Select Users</label>
              <div className="bg-slate-800/50 rounded-lg p-4 max-h-60 overflow-y-auto space-y-2">
                {users.filter(u => u.role.toLowerCase() === 'student' || u.role.toLowerCase() === 'teacher' || u.role.toLowerCase() === 'user').map(user => (
                  <div key={user.id} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={bulkEnrollDialog.selectedUsers.includes(user.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setBulkEnrollDialog({ ...bulkEnrollDialog, selectedUsers: [...bulkEnrollDialog.selectedUsers, user.id] })
                        } else {
                          setBulkEnrollDialog({ ...bulkEnrollDialog, selectedUsers: bulkEnrollDialog.selectedUsers.filter(id => id !== user.id) })
                        }
                      }}
                      className="mt-1"
                    />
                    <div>
                      <p className="text-white font-medium">{user.username} ({user.role})</p>
                      <p className="text-slate-400 text-sm">{user.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <GlassButton
                onClick={() => handleBulkEnroll(bulkEnrollDialog.classId, bulkEnrollDialog.selectedUsers)}
                className="flex-1"
                disabled={bulkEnrollDialog.selectedUsers.length === 0 || enrollStudent.isPending}
              >
                {enrollStudent.isPending ? 'Enrolling...' : `Enroll ${bulkEnrollDialog.selectedUsers.length} Users`}
              </GlassButton>
              <GlassButton
                variant="secondary"
                onClick={() => setBulkEnrollDialog({ open: false, classId: null, selectedUsers: [] })}
                className="flex-1"
                disabled={enrollStudent.isPending}
              >
                Cancel
              </GlassButton>
            </div>
          </div>
        </Modal>

        {/* Bulk Assign Policy Dialog */}
        <Modal
          isOpen={bulkAssignPolicyDialog.open}
          onClose={() => setBulkAssignPolicyDialog({ open: false, policyId: null, selectedClasses: [] })}
          title="Bulk Assign Policy to Classes"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Select Policy</label>
              <select
                value={bulkAssignPolicyDialog.policyId || ''}
                onChange={(e) => setBulkAssignPolicyDialog({ ...bulkAssignPolicyDialog, policyId: e.target.value ? parseInt(e.target.value) : null })}
                className="input-field"
              >
                <option value="">Select a policy</option>
                {policies.map(policy => (
                  <option key={policy.id} value={policy.id}>{policy.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Select Classes</label>
              <div className="bg-slate-800/50 rounded-lg p-4 max-h-60 overflow-y-auto space-y-2">
                {classes.map(classData => (
                  <div key={classData.id} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={bulkAssignPolicyDialog.selectedClasses.includes(classData.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setBulkAssignPolicyDialog({ ...bulkAssignPolicyDialog, selectedClasses: [...bulkAssignPolicyDialog.selectedClasses, classData.id] })
                        } else {
                          setBulkAssignPolicyDialog({ ...bulkAssignPolicyDialog, selectedClasses: bulkAssignPolicyDialog.selectedClasses.filter(id => id !== classData.id) })
                        }
                      }}
                      className="mt-1"
                    />
                    <div>
                      <p className="text-white font-medium">{classData.name}</p>
                      <p className="text-slate-400 text-sm">{classData.grade} - {classData.room || 'No room'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <GlassButton
                onClick={() => handleBulkAssignPolicy(bulkAssignPolicyDialog.policyId, bulkAssignPolicyDialog.selectedClasses)}
                className="flex-1"
                disabled={!bulkAssignPolicyDialog.policyId || bulkAssignPolicyDialog.selectedClasses.length === 0 || updateClass.isPending}
              >
                {updateClass.isPending ? 'Assigning...' : `Assign to ${bulkAssignPolicyDialog.selectedClasses.length} Classes`}
              </GlassButton>
              <GlassButton
                variant="secondary"
                onClick={() => setBulkAssignPolicyDialog({ open: false, policyId: null, selectedClasses: [] })}
                className="flex-1"
                disabled={updateClass.isPending}
              >
                Cancel
              </GlassButton>
            </div>
          </div>
        </Modal>

        {/* Create Timetable Dialog */}
        <Modal
          isOpen={timetableDialog.open}
          onClose={() => setTimetableDialog({ open: false, classId: null, dayOfWeek: 'Monday', startTime: '', endTime: '', policyId: '' })}
          title="Add Timetable Entry"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Day of Week</label>
              <select
                value={timetableDialog.dayOfWeek}
                onChange={(e) => setTimetableDialog({ ...timetableDialog, dayOfWeek: e.target.value })}
                className="input-field"
              >
                <option value="Monday">Monday</option>
                <option value="Tuesday">Tuesday</option>
                <option value="Wednesday">Wednesday</option>
                <option value="Thursday">Thursday</option>
                <option value="Friday">Friday</option>
                <option value="Saturday">Saturday</option>
                <option value="Sunday">Sunday</option>
              </select>
            </div>
            <GlassInput
              label="Start Time"
              value={timetableDialog.startTime}
              onChange={(e) => setTimetableDialog({ ...timetableDialog, startTime: e.target.value })}
              placeholder="e.g., 09:00"
              type="time"
            />
            <GlassInput
              label="End Time"
              value={timetableDialog.endTime}
              onChange={(e) => setTimetableDialog({ ...timetableDialog, endTime: e.target.value })}
              placeholder="e.g., 10:00"
              type="time"
            />
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Policy (Optional)</label>
              <select
                value={timetableDialog.policyId}
                onChange={(e) => setTimetableDialog({ ...timetableDialog, policyId: e.target.value })}
                className="input-field"
              >
                <option value="">No Policy</option>
                {policies.map(policy => (
                  <option key={policy.id} value={policy.id}>{policy.name}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <GlassButton
                onClick={handleCreateTimetable}
                className="flex-1"
                disabled={createTimetable.isPending}
              >
                {createTimetable.isPending ? 'Creating...' : 'Create Timetable'}
              </GlassButton>
              <GlassButton
                variant="secondary"
                onClick={() => setTimetableDialog({ open: false, classId: null, dayOfWeek: 'Monday', startTime: '', endTime: '', policyId: '' })}
                className="flex-1"
                disabled={createTimetable.isPending}
              >
                Cancel
              </GlassButton>
            </div>
          </div>
        </Modal>

      </main>
    </div>
  )
}

export default AdminDashboard
