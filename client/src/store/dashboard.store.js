import { create } from 'zustand'

export const useDashboardStore = create((set) => ({
  activeTab: 'pending',
  pendingRequests: [],
  allRequests: [],
  activeSessions: [],
  activityLogs: [],
  classes: [],
  policies: [],
  
  setActiveTab: (tab) => set({ activeTab: tab }),
  
  setPendingRequests: (requests) => set({ pendingRequests: requests }),
  setAllRequests: (requests) => set({ allRequests: requests }),
  setActiveSessions: (sessions) => set({ activeSessions: sessions }),
  setActivityLogs: (logs) => set({ activityLogs: logs }),
  setClasses: (classes) => set({ classes }),
  setPolicies: (policies) => set({ policies }),
  
  addPendingRequest: (request) => set((state) => ({
    pendingRequests: [...state.pendingRequests, request]
  })),
  
  removePendingRequest: (requestId) => set((state) => ({
    pendingRequests: state.pendingRequests.filter(r => r.id !== requestId)
  })),
  
  addActiveSession: (session) => set((state) => ({
    activeSessions: [...state.activeSessions, session]
  })),
  
  removeActiveSession: (sessionId) => set((state) => ({
    activeSessions: state.activeSessions.filter(s => s.id !== sessionId)
  })),
  
  addActivityLog: (log) => set((state) => ({
    activityLogs: [log, ...state.activityLogs]
  })),
  
  addClass: (classData) => set((state) => ({
    classes: [...state.classes, classData]
  })),
  
  updateClass: (classId, classData) => set((state) => ({
    classes: state.classes.map(c => c.id === classId ? { ...c, ...classData } : c)
  })),
  
  removeClass: (classId) => set((state) => ({
    classes: state.classes.filter(c => c.id !== classId)
  })),
  
  addPolicy: (policy) => set((state) => ({
    policies: [...state.policies, policy]
  })),
  
  updatePolicy: (policyId, policyData) => set((state) => ({
    policies: state.policies.map(p => p.id === policyId ? { ...p, ...policyData } : p)
  })),
  
  removePolicy: (policyId) => set((state) => ({
    policies: state.policies.filter(p => p.id !== policyId)
  })),
}))
