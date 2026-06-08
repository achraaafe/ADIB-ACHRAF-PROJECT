import { createContext, useContext, useState, useEffect } from 'react'

const AppContext = createContext(null)

const STORAGE_KEYS = {
  MESSAGES: 'adib_messages',
  FILES: 'adib_files',
  TEAMS: 'adib_teams',
  EVENTS: 'adib_events',
  ACTIVITIES: 'adib_activities',
  CALLS: 'adib_calls',
  USER: 'adib_user'
}

const defaultUser = {
  id: 'user_1',
  username: 'Utilisateur',
  role: 'admin',
  avatar: 'U',
  isOnline: true
}

const defaultMessages = [
  { id: 1, content: 'Bienvenue sur EDUNET !', sender_id: 'system', sender_name: 'Système', sender_role: 'system', timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: 2, content: 'Salut tout le monde !', sender_id: 'user_2', sender_name: 'Jean Dupont', sender_role: 'member', timestamp: new Date(Date.now() - 1800000).toISOString() },
]

const defaultFiles = [
  { id: 1, name: 'Document projet.pdf', type: 'pdf', size: '2.4 MB', date: 'Il y a 2 heures', icon: 'FileText', color: '#ef4444' },
  { id: 2, name: 'Design mockup.png', type: 'image', size: '5.1 MB', date: 'Il y a 1 jour', icon: 'Image', color: '#22c55e' },
]

const defaultTeams = [
  { id: 1, name: 'EDUNET Team', members: [{ id: 'user_1', name: 'Utilisateur', role: 'admin', avatar: 'U', isOnline: true }, { id: 'user_2', name: 'Jean Dupont', role: 'member', avatar: 'J', isOnline: true }, { id: 'user_3', name: 'Marie Martin', role: 'member', avatar: 'M', isOnline: false }], description: 'Équipe principale du projet', role: 'admin', color: '#f97316' },
  { id: 2, name: 'Development', members: [{ id: 'user_4', name: 'Pierre Bernard', role: 'admin', avatar: 'P', isOnline: true }, { id: 'user_5', name: 'Sophie Petit', role: 'member', avatar: 'S', isOnline: true }], description: 'Développement backend et frontend', role: 'member', color: '#22c55e' },
]

const defaultEvents = [
  { id: 1, title: 'Réunion équipe', date: new Date().toISOString().split('T')[0], time: '10:00', location: 'Salle de réunion A', attendees: 8, color: '#f97316' },
]

const defaultActivities = [
  { id: 1, type: 'message', user: 'Jean Dupont', action: 'a envoyé un message', time: 'Il y a 2 min', icon: 'MessageSquare', color: '#f97316' },
  { id: 2, type: 'file', user: 'Marie Martin', action: 'a partagé un fichier', time: 'Il y a 5 min', icon: 'FileText', color: '#22c55e' },
]

const defaultCalls = [
  { id: 1, name: 'Jean Dupont', type: 'video', duration: '15 min', time: 'Il y a 2 heures', status: 'completed', avatar: 'J' },
  { id: 2, name: 'Marie Martin', type: 'audio', duration: '8 min', time: 'Il y a 5 heures', status: 'completed', avatar: 'M' },
]

const loadFromStorage = (key, defaultValue) => {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch (error) {
    return defaultValue
  }
}

const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error('Error saving to localStorage:', error)
  }
}

export function AppProvider({ children }) {
  const [messages, setMessages] = useState(() => loadFromStorage(STORAGE_KEYS.MESSAGES, defaultMessages))
  const [files, setFiles] = useState(() => loadFromStorage(STORAGE_KEYS.FILES, defaultFiles))
  const [teams, setTeams] = useState(() => loadFromStorage(STORAGE_KEYS.TEAMS, defaultTeams))
  const [events, setEvents] = useState(() => loadFromStorage(STORAGE_KEYS.EVENTS, defaultEvents))
  const [activities, setActivities] = useState(() => loadFromStorage(STORAGE_KEYS.ACTIVITIES, defaultActivities))
  const [calls, setCalls] = useState(() => loadFromStorage(STORAGE_KEYS.CALLS, defaultCalls))
  const [user, setUser] = useState(() => loadFromStorage(STORAGE_KEYS.USER, defaultUser))
  const [activeScreen, setActiveScreen] = useState('chat')

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.MESSAGES, messages)
  }, [messages])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.FILES, files)
  }, [files])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TEAMS, teams)
  }, [teams])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.EVENTS, events)
  }, [events])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ACTIVITIES, activities)
  }, [activities])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CALLS, calls)
  }, [calls])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.USER, user)
  }, [user])

  const addMessage = (content, type = 'text', audioUrl = null) => {
    const newMessage = {
      id: Date.now(),
      content,
      type,
      audioUrl,
      sender_id: user.id,
      sender_name: user.username,
      sender_role: user.role,
      timestamp: new Date().toISOString()
    }
    setMessages(prev => [...prev, newMessage])
    
    const newActivity = {
      id: Date.now(),
      type: type === 'audio' ? 'audio' : 'message',
      user: user.username,
      action: type === 'audio' ? 'a envoyé un message vocal' : 'a envoyé un message',
      time: 'À l\'instant',
      icon: type === 'audio' ? 'Mic' : 'MessageSquare',
      color: '#f97316'
    }
    setActivities(prev => [newActivity, ...prev].slice(0, 20))
  }

  const addFile = (file) => {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1)
    const extension = file.name.split('.').pop().toLowerCase()
    
    const iconMap = {
      'pdf': 'FileText',
      'png': 'Image',
      'jpg': 'Image',
      'jpeg': 'Image',
      'gif': 'Image',
      'mp3': 'Music',
      'mp4': 'Video',
      'doc': 'FileText',
      'docx': 'FileText',
      'ppt': 'FileText',
      'pptx': 'FileText',
    }
    
    const colorMap = {
      'pdf': '#ef4444',
      'png': '#22c55e',
      'jpg': '#22c55e',
      'jpeg': '#22c55e',
      'gif': '#22c55e',
      'mp3': '#3b82f6',
      'mp4': '#a855f7',
      'doc': '#f97316',
      'docx': '#f97316',
      'ppt': '#f97316',
      'pptx': '#f97316',
    }
    
    const newFile = {
      id: Date.now(),
      name: file.name,
      type: extension,
      size: `${sizeInMB} MB`,
      date: 'À l\'instant',
      icon: iconMap[extension] || 'FileText',
      color: colorMap[extension] || '#f97316',
      fileObject: file
    }
    
    setFiles(prev => [newFile, ...prev])
    
    const newActivity = {
      id: Date.now(),
      type: 'file',
      user: user.username,
      action: 'a partagé un fichier',
      time: 'À l\'instant',
      icon: 'FileText',
      color: '#22c55e'
    }
    setActivities(prev => [newActivity, ...prev].slice(0, 20))
  }

  const deleteFile = (fileId) => {
    setFiles(prev => prev.filter(file => file.id !== fileId))
  }

  const addTeam = (name, description, color) => {
    const newTeam = {
      id: Date.now(),
      name,
      description,
      members: [{ id: user.id, name: user.username, role: 'admin', avatar: user.username[0].toUpperCase() }],
      role: 'admin',
      color,
      isFavorite: false
    }
    setTeams(prev => [...prev, newTeam])
    
    const newActivity = {
      id: Date.now(),
      type: 'team',
      user: user.username,
      action: 'a créé une équipe',
      time: 'À l\'instant',
      icon: 'Users',
      color: '#f97316'
    }
    setActivities(prev => [newActivity, ...prev].slice(0, 20))
  }

  const addTeamMember = (teamId, memberName) => {
    setTeams(prev => prev.map(team => {
      if (team.id === teamId) {
        const newMember = {
          id: Date.now(),
          name: memberName,
          role: 'member',
          avatar: memberName[0].toUpperCase()
        }
        return { ...team, members: [...team.members, newMember] }
      }
      return team
    }))
    
    const newActivity = {
      id: Date.now(),
      type: 'team',
      user: user.username,
      action: `a ajouté ${memberName} à l'équipe`,
      time: 'À l\'instant',
      icon: 'UserPlus',
      color: '#22c55e'
    }
    setActivities(prev => [newActivity, ...prev].slice(0, 20))
  }

  const removeTeamMember = (teamId, memberId) => {
    setTeams(prev => prev.map(team => {
      if (team.id === teamId) {
        return { ...team, members: team.members.filter(m => m.id !== memberId) }
      }
      return team
    }))
    
    const newActivity = {
      id: Date.now(),
      type: 'team',
      user: user.username,
      action: 'a retiré un membre de l\'équipe',
      time: 'À l\'instant',
      icon: 'UserPlus',
      color: '#ef4444'
    }
    setActivities(prev => [newActivity, ...prev].slice(0, 20))
  }

  const editTeam = (teamId, name, description, color) => {
    setTeams(prev => prev.map(team => {
      if (team.id === teamId) {
        return { ...team, name, description, color }
      }
      return team
    }))
    
    const newActivity = {
      id: Date.now(),
      type: 'team',
      user: user.username,
      action: 'a modifié une équipe',
      time: 'À l\'instant',
      icon: 'Settings',
      color: '#3b82f6'
    }
    setActivities(prev => [newActivity, ...prev].slice(0, 20))
  }

  const deleteTeam = (teamId) => {
    const team = teams.find(t => t.id === teamId)
    setTeams(prev => prev.filter(t => t.id !== teamId))
    
    const newActivity = {
      id: Date.now(),
      type: 'team',
      user: user.username,
      action: `a supprimé l'équipe ${team?.name}`,
      time: 'À l\'instant',
      icon: 'Trash2',
      color: '#ef4444'
    }
    setActivities(prev => [newActivity, ...prev].slice(0, 20))
  }

  const toggleTeamFavorite = (teamId) => {
    setTeams(prev => prev.map(team => {
      if (team.id === teamId) {
        return { ...team, isFavorite: !team.isFavorite }
      }
      return team
    }))
  }

  const addEvent = (title, date, time, location) => {
    const newEvent = {
      id: Date.now(),
      title,
      date,
      time,
      location,
      attendees: 1,
      color: '#f97316'
    }
    setEvents(prev => [...prev, newEvent])
    
    const newActivity = {
      id: Date.now(),
      type: 'event',
      user: user.username,
      action: 'a créé un événement',
      time: 'À l\'instant',
      icon: 'Calendar',
      color: '#3b82f6'
    }
    setActivities(prev => [newActivity, ...prev].slice(0, 20))
  }

  const addCall = (name, type) => {
    const newCall = {
      id: Date.now(),
      name,
      type,
      duration: '0 min',
      time: 'À l\'instant',
      status: 'completed',
      avatar: name.charAt(0).toUpperCase()
    }
    setCalls(prev => [newCall, ...prev])
    
    const newActivity = {
      id: Date.now(),
      type: 'call',
      user: user.username,
      action: type === 'video' ? 'a effectué un appel vidéo' : 'a effectué un appel audio',
      time: 'À l\'instant',
      icon: type === 'video' ? 'Video' : 'Phone',
      color: type === 'video' ? '#3b82f6' : '#22c55e'
    }
    setActivities(prev => [newActivity, ...prev].slice(0, 20))
  }

  const value = {
    messages,
    setMessages,
    addMessage,
    files,
    setFiles,
    addFile,
    deleteFile,
    teams,
    setTeams,
    addTeam,
    addTeamMember,
    removeTeamMember,
    editTeam,
    deleteTeam,
    toggleTeamFavorite,
    events,
    setEvents,
    addEvent,
    activities,
    setActivities,
    calls,
    setCalls,
    addCall,
    user,
    setUser,
    activeScreen,
    setActiveScreen
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}
