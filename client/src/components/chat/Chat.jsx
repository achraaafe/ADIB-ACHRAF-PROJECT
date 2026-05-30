import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Paperclip, X, Image, Mic, FileText, Trash2, MoreVertical, Phone, Video, Search, Users, Calendar, FileText as FileIcon, Grid, MessageSquare, ChevronDown, Bell, Settings, HelpCircle, Activity, BookOpen, Layout, Star, Archive, Plus, Smile, Reply, Edit2, Copy, Share2, Volume2, VolumeX, Pin, Bookmark, Check, CheckCheck, Eye, EyeOff } from 'lucide-react'
import { useAuthStore } from '../../store/auth.store'
import { chatService } from '../../services/chat.service'
import { websocketService } from '../../services/websocket.service'
import ActivityPanel from './Activity'
import TeamsPanel from './Teams'
import CalendarPanel from './Calendar'
import FilesPanel from './Files'
import CallsPanel from './Calls'
import GridPanel from './Grid'
import SettingsPanel from './Settings'

// Emoji data
const EMOJIS = [
  '😀', '😂', '😍', '🥰', '😎', '🤔', '😢', '😡', '👍', '👎',
  '❤️', '💔', '🔥', '⭐', '✨', '🎉', '💯', '✅', '❌', '⚡',
  '🙏', '👋', '🤝', '💪', '🎯', '🚀', '💡', '📚', '🎨', '🎵'
]

function Chat({ chatType, classId = null }) {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [showFileUpload, setShowFileUpload] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [activeTab, setActiveTab] = useState('posts')
  const [activeNav, setActiveNav] = useState('chat')
  const [showLeftSidebar, setShowLeftSidebar] = useState(true)
  const [showRightSidebar, setShowRightSidebar] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTeam, setSelectedTeam] = useState(null)
  const [selectedChannel, setSelectedChannel] = useState(null)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [replyingTo, setReplyingTo] = useState(null)
  const [editingMessage, setEditingMessage] = useState(null)
  const [selectedMessage, setSelectedMessage] = useState(null)
  const [showMessageMenu, setShowMessageMenu] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [typingUsers, setTypingUsers] = useState([])
  const [onlineUsers, setOnlineUsers] = useState([])
  const [pinnedMessages, setPinnedMessages] = useState([])
  const [bookmarkedMessages, setBookmarkedMessages] = useState([])
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [showReactions, setShowReactions] = useState(false)
  const [reactionMessageId, setReactionMessageId] = useState(null)
  const [muted, setMuted] = useState(false)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [activePanel, setActivePanel] = useState(null)
  const messagesEndRef = useRef(null)
  const fileInputRef = useRef(null)
  const recordingRef = useRef(null)

  useEffect(() => {
    loadMessages()

    const handleChatMessage = (data) => {
      console.log('💬 New chat message received:', data)
      setMessages(prev => [...prev, data])
      if (!muted && notificationsEnabled) {
        playNotificationSound()
      }
    }

    const handleTyping = (data) => {
      if (data.userId !== user.id) {
        setTypingUsers(prev => {
          if (!prev.includes(data.username)) {
            return [...prev, data.username]
          }
          return prev
        })
        setTimeout(() => {
          setTypingUsers(prev => prev.filter(u => u !== data.username))
        }, 3000)
      }
    }

    const handleUserOnline = (data) => {
      setOnlineUsers(prev => [...new Set([...prev, data.username])])
    }

    const handleUserOffline = (data) => {
      setOnlineUsers(prev => prev.filter(u => u !== data.username))
    }

    websocketService.on('chat-message', handleChatMessage)
    websocketService.on('user-typing', handleTyping)
    websocketService.on('user-online', handleUserOnline)
    websocketService.on('user-offline', handleUserOffline)

    if (chatType === 'class' && classId) {
      websocketService.emit('class-join', { classId })
    }

    return () => {
      websocketService.off('chat-message')
      websocketService.off('user-typing')
      websocketService.off('user-online')
      websocketService.off('user-offline')
      if (chatType === 'class' && classId) {
        websocketService.emit('class-leave', { classId })
      }
    }
  }, [chatType, classId, user.id, muted, notificationsEnabled])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const loadMessages = async () => {
    try {
      const data = await chatService.getMessages(chatType, classId)
      setMessages(data)
    } catch (error) {
      console.error('Error loading messages:', error)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const playNotificationSound = () => {
    const audio = new Audio('/notification.mp3')
    audio.play().catch(() => {})
  }

  const handleTyping = () => {
    if (!isTyping) {
      setIsTyping(true)
      websocketService.emit('user-typing', { userId: user.id, username: user.username })
      setTimeout(() => setIsTyping(false), 1000)
    }
  }

  const handleReply = (message) => {
    setReplyingTo(message)
    setShowMessageMenu(false)
  }

  const handleEdit = (message) => {
    setEditingMessage(message)
    setNewMessage(message.content)
    setShowMessageMenu(false)
  }

  const handlePin = (message) => {
    if (pinnedMessages.includes(message.id)) {
      setPinnedMessages(prev => prev.filter(id => id !== message.id))
    } else {
      setPinnedMessages(prev => [...prev, message.id])
    }
    setShowMessageMenu(false)
  }

  const handleBookmark = (message) => {
    if (bookmarkedMessages.includes(message.id)) {
      setBookmarkedMessages(prev => prev.filter(id => id !== message.id))
    } else {
      setBookmarkedMessages(prev => [...prev, message.id])
    }
    setShowMessageMenu(false)
  }

  const handleReaction = (message, emoji) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id === message.id) {
        const reactions = msg.reactions || {}
        reactions[emoji] = (reactions[emoji] || 0) + 1
        return { ...msg, reactions }
      }
      return msg
    }))
    setShowReactions(false)
    setReactionMessageId(null)
  }

  const handleVoiceRecord = () => {
    if (isRecording) {
      setIsRecording(false)
      setRecordingTime(0)
    } else {
      setIsRecording(true)
      setRecordingTime(0)
      const interval = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)
      recordingRef.current = interval
    }
  }

  const handleCopyMessage = (message) => {
    navigator.clipboard.writeText(message.content)
    setShowMessageMenu(false)
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() && !selectedFile) return

    try {
      if (editingMessage) {
        // Edit existing message
        await chatService.editMessage(editingMessage.id, { content: newMessage })
        setMessages(prev => prev.map(msg => 
          msg.id === editingMessage.id ? { ...msg, content: newMessage, edited: true } : msg
        ))
        setEditingMessage(null)
      } else {
        const messageData = {
          sender_id: user.id,
          sender_name: user.username,
          sender_role: user.role,
          content: newMessage,
          class_id: classId,
          reply_to: replyingTo?.id,
          reply_to_content: replyingTo?.content,
          reply_to_name: replyingTo?.sender_name
        }

        if (selectedFile) {
          const formData = new FormData()
          formData.append('file', selectedFile)
          formData.append('sender_id', user.id)
          formData.append('sender_name', user.username)
          formData.append('sender_role', user.role)
          if (classId) formData.append('class_id', classId)
          if (replyingTo) {
            formData.append('reply_to', replyingTo.id)
            formData.append('reply_to_content', replyingTo.content)
            formData.append('reply_to_name', replyingTo.sender_name)
          }

          await chatService.sendFileMessage(chatType, formData)
          setSelectedFile(null)
          setShowFileUpload(false)
        } else {
          await chatService.sendMessage(chatType, messageData)
        }
      }
      setNewMessage('')
      setReplyingTo(null)
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
      setShowFileUpload(false)
    }
  }

  const handleClearChat = async () => {
    if (confirm('Are you sure you want to clear this chat?')) {
      try {
        await chatService.clearChat(chatType, classId)
        setMessages([])
      } catch (error) {
        console.error('Error clearing chat:', error)
      }
    }
  }

  const handleDelete = async (messageId) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce message?')) {
      try {
        await chatService.deleteMessage(messageId)
        setMessages(prev => prev.filter(msg => msg.id !== messageId))
        setShowMessageMenu(false)
      } catch (error) {
        console.error('Error deleting message:', error)
      }
    }
  }

  const getChatTitle = () => {
    switch (chatType) {
      case 'global': return 'Chat Global'
      case 'teachers': return 'Chat Enseignants'
      case 'class': return `Classe ${classId}`
      default: return 'Chat'
    }
  }

  const getFileIcon = (fileType) => {
    if (fileType?.startsWith('image/')) return <Image className="w-5 h-5" />
    if (fileType?.startsWith('audio/')) return <Mic className="w-5 h-5" />
    return <FileText className="w-5 h-5" />
  }

  const getAvatar = (name) => {
    return name?.charAt(0)?.toUpperCase() || '?'
  }

  const getAvatarColor = (name) => {
    const colors = [
      'bg-purple-600', 'bg-blue-600', 'bg-green-600', 'bg-teal-600',
      'bg-pink-600', 'bg-indigo-600', 'bg-orange-600', 'bg-red-600'
    ]
    const index = name?.charCodeAt(0) % colors.length || 0
    return colors[index]
  }

  const isOwnMessage = (message) => message.sender_id === user.id

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now - date
    
    if (diff < 60000) return 'À l\'instant'
    if (diff < 3600000) return `Il y a ${Math.floor(diff / 60000)}m`
    if (diff < 86400000) return `Il y a ${Math.floor(diff / 3600000)}h`
    return date.toLocaleDateString('fr-FR')
  }

  const formatRecordingTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleNavClick = (navId) => {
    setActiveNav(navId)
    switch (navId) {
      case 'activity':
        setActivePanel('activity')
        break
      case 'chat':
        setActivePanel(null)
        navigate('/chat/global')
        break
      case 'teams':
        setActivePanel('teams')
        break
      case 'calendar':
        setActivePanel('calendar')
        break
      case 'files':
        setActivePanel('files')
        break
      case 'calls':
        setActivePanel('calls')
        break
      default:
        break
    }
  }

  const handleTeamClick = (team) => {
    setSelectedTeam(team)
    setSelectedChannel(null)
  }

  const handleChannelClick = (channel) => {
    setSelectedChannel(channel)
    // Filter messages based on selected channel
    if (channel) {
      const filteredMessages = messages.filter(msg => 
        msg.channel_id === channel.id || !msg.channel_id
      )
      setMessages(filteredMessages)
    } else {
      loadMessages()
    }
  }

  const handleSearch = (e) => {
    setSearchQuery(e.target.value)
  }

  useEffect(() => {
    if (searchQuery) {
      const filteredMessages = messages.filter(msg =>
        msg.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.sender_name?.toLowerCase().includes(searchQuery.toLowerCase())
      )
      setMessages(filteredMessages)
    } else {
      loadMessages()
    }
  }, [searchQuery])

  const handlePhoneCall = () => {
    alert('Phone call feature coming soon!')
  }

  const handleVideoCall = () => {
    alert('Video call feature coming soon!')
  }

  const handleSettings = () => {
    setActivePanel('settings')
  }

  const handleGrid = () => {
    setActivePanel('grid')
  }

  const toggleRightSidebar = () => {
    setShowRightSidebar(!showRightSidebar)
  }

  const tabs = [
    { id: 'posts', icon: MessageSquare, label: 'Posts' },
    { id: 'files', icon: FileIcon, label: 'Files' },
    { id: 'wiki', icon: BookOpen, label: 'Wiki' },
  ]

  const navItems = [
    { id: 'activity', icon: Activity, label: 'Activity' },
    { id: 'chat', icon: MessageSquare, label: 'Chat' },
    { id: 'teams', icon: Users, label: 'Teams' },
    { id: 'calendar', icon: Calendar, label: 'Calendar' },
    { id: 'files', icon: FileIcon, label: 'Files' },
    { id: 'calls', icon: Phone, label: 'Calls' },
  ]

  const channels = [
    { id: 1, name: 'General', unread: 5 },
    { id: 2, name: 'Announcements', unread: 0 },
    { id: 3, name: 'Random', unread: 12 },
    { id: 4, name: 'Projects', unread: 2 },
  ]

  const teams = [
    { id: 1, name: 'EDUNET Team', members: 24 },
    { id: 2, name: 'Development', members: 8 },
    { id: 3, name: 'Design', members: 5 },
  ]

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', background: '#0e0f11', fontFamily: '"Outfit", sans-serif', overflow: 'hidden', margin: 0, padding: 0, position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
      {/* Left Sidebar - Main Navigation */}
      <div style={{ width: showLeftSidebar ? '72px' : '0px', background: '#1d1e22', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0', gap: '16px', transition: 'all 0.3s', overflow: 'hidden', borderRight: '1px solid #32333a' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '20px', marginBottom: '20px', boxShadow: '0 4px 14px rgba(249,115,22,0.35)' }}>
          T
        </div>
        
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleNavClick(item.id)}
            style={{
              padding: '14px',
              borderRadius: '12px',
              transition: 'all 0.18s',
              background: activeNav === item.id ? 'rgba(249,115,22,0.20)' : 'transparent',
              color: activeNav === item.id ? '#f97316' : '#9a9894',
              cursor: 'pointer',
              border: 'none',
              position: 'relative'
            }}
            title={item.label}
          >
            <item.icon style={{ width: '24px', height: '24px' }} />
            {item.id === 'chat' && messages.length > 0 && (
              <span style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                width: '8px',
                height: '8px',
                background: '#f97316',
                borderRadius: '100%'
              }} />
            )}
          </button>
        ))}

        <div style={{ flex: 1 }} />

        <button 
          onClick={() => setMuted(!muted)}
          style={{ padding: '14px', borderRadius: '12px', color: muted ? '#f97316' : '#9a9894', background: muted ? 'rgba(249,115,22,0.10)' : 'transparent', cursor: 'pointer', border: 'none', transition: 'all 0.18s' }} 
          title={muted ? "Activer les notifications" : "Désactiver les notifications"}
        >
          {muted ? <VolumeX style={{ width: '24px', height: '24px' }} /> : <Volume2 style={{ width: '24px', height: '24px' }} />}
        </button>
        <button style={{ padding: '14px', borderRadius: '12px', color: '#9a9894', background: 'transparent', cursor: 'pointer', border: 'none', transition: 'all 0.18s' }} title="Grille" onClick={handleGrid}>
          <Grid style={{ width: '24px', height: '24px' }} />
        </button>
        <button style={{ padding: '14px', borderRadius: '12px', color: '#9a9894', background: 'transparent', cursor: 'pointer', border: 'none', transition: 'all 0.18s' }} title="Paramètres" onClick={handleSettings}>
          <Settings style={{ width: '24px', height: '24px' }} />
        </button>
        <div style={{ width: '40px', height: '40px', borderRadius: '100px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 14px rgba(249,115,22,0.35)' }}>
          {getAvatar(user.username)}
        </div>
      </div>

      {/* Second Sidebar - Teams/Channels */}
      <div style={{ width: showLeftSidebar ? '320px' : '0px', background: '#16171a', borderRight: '1px solid #32333a', display: 'flex', flexDirection: 'column', transition: 'all 0.3s', overflow: 'hidden' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #32333a' }}>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={handleSearch}
              style={{
                width: '100%',
                background: '#1d1e22',
                padding: '12px 16px 12px 44px',
                borderRadius: '12px',
                fontSize: '14px',
                color: '#f0efed',
                border: '1px solid #32333a',
                outline: 'none',
                transition: 'all 0.18s'
              }}
            />
            <Search style={{ width: '18px', height: '18px', color: '#9a9894', position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
          </div>
        </div>

        {/* Pinned Messages Section */}
        {pinnedMessages.length > 0 && (
          <div style={{ padding: '16px', borderBottom: '1px solid #32333a' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Pin style={{ width: '14px', height: '14px', color: '#f97316' }} />
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#f97316', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Messages épinglés</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {messages.filter(m => pinnedMessages.includes(m.id)).slice(0, 2).map((msg) => (
                <div key={msg.id} style={{ padding: '10px', background: '#1d1e22', borderRadius: '8px', fontSize: '12px', color: '#9a9894', cursor: 'pointer' }}>
                  {msg.content?.substring(0, 50)}...
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {/* Teams Section */}
          <div style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#9a9894', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Équipes</span>
              <button style={{ color: '#9a9894', background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <Plus style={{ width: '16px', height: '16px' }} />
              </button>
            </div>
            {teams.map((team) => (
              <div
                key={team.id}
                onClick={() => handleTeamClick(team)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  marginBottom: '4px',
                  background: selectedTeam?.id === team.id ? 'rgba(249,115,22,0.10)' : 'transparent',
                  transition: 'all 0.18s'
                }}
              >
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, rgba(249,115,22,0.20) 0%, rgba(249,115,22,0.10) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Users style={{ width: '18px', height: '18px', color: '#f97316' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '14px', fontWeight: 500, color: '#f0efed' }}>{team.name}</p>
                  <p style={{ fontSize: '12px', color: '#9a9894' }}>{team.members} membres</p>
                </div>
                <ChevronDown style={{ width: '16px', height: '16px', color: '#9a9894' }} />
              </div>
            ))}
          </div>

          {/* Channels Section */}
          <div style={{ padding: '16px', borderTop: '1px solid #32333a' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#9a9894', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Canaux</span>
              <button style={{ color: '#9a9894', background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <Plus style={{ width: '16px', height: '16px' }} />
              </button>
            </div>
            {channels.map((channel) => (
              <div
                key={channel.id}
                onClick={() => handleChannelClick(channel)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  marginBottom: '4px',
                  background: selectedChannel?.id === channel.id ? 'rgba(249,115,22,0.10)' : 'transparent',
                  transition: 'all 0.18s'
                }}
              >
                <span style={{ color: '#9a9894', fontSize: '16px' }}>#</span>
                <span style={{ fontSize: '14px', color: '#f0efed', flex: 1 }}>{channel.name}</span>
                {channel.unread > 0 && (
                  <span style={{ background: '#f97316', color: '#fff', fontSize: '11px', padding: '2px 8px', borderRadius: '100px', fontWeight: 600 }}>
                    {channel.unread}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Online Users Section */}
          {onlineUsers.length > 0 && (
            <div style={{ padding: '16px', borderTop: '1px solid #32333a' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <div style={{ width: '8px', height: '8px', background: '#22c55e', borderRadius: '100%' }} />
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#22c55e', textTransform: 'uppercase', letterSpacing: '0.5px' }}>En ligne ({onlineUsers.length})</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {onlineUsers.map((username, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '100px', background: '#1d1e22', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f0efed', fontSize: '12px', fontWeight: 600 }}>
                      {getAvatar(username)}
                    </div>
                    <span style={{ fontSize: '13px', color: '#f0efed' }}>{username}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Favorites Section */}
          <div style={{ padding: '16px', borderTop: '1px solid #32333a' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#9a9894', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Favoris</span>
            </div>
            {bookmarkedMessages.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {messages.filter(m => bookmarkedMessages.includes(m.id)).slice(0, 3).map((msg) => (
                  <div 
                    key={msg.id} 
                    onClick={() => {
                      // Scroll to message
                      const messageElement = document.getElementById(`message-${msg.id}`)
                      if (messageElement) {
                        messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
                      }
                    }}
                    style={{ 
                      padding: '10px', 
                      background: '#1d1e22', 
                      borderRadius: '8px', 
                      fontSize: '12px', 
                      color: '#9a9894', 
                      cursor: 'pointer',
                      transition: 'all 0.18s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = '#f97316'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <Star style={{ width: '12px', height: '12px', color: '#f97316', fill: '#f97316' }} />
                      <span style={{ fontWeight: 600, color: '#f0efed' }}>{msg.sender_name}</span>
                    </div>
                    {msg.content?.substring(0, 40)}...
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', borderRadius: '12px', cursor: 'pointer', transition: 'all 0.18s' }}>
                <Star style={{ width: '16px', height: '16px', color: '#9a9894' }} />
                <span style={{ fontSize: '14px', color: '#f0efed' }}>Aucun favori</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#0e0f11' }}>
        {/* Header */}
        <div style={{ background: '#16171a', borderBottom: '1px solid #32333a', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => setShowLeftSidebar(!showLeftSidebar)}
              style={{ padding: '10px', color: '#9a9894', background: '#1d1e22', border: '1px solid #32333a', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.18s' }}
            >
              <Layout style={{ width: '20px', height: '20px' }} />
            </button>
            <div>
              <h3 style={{ color: '#f0efed', fontWeight: 600, fontSize: '16px' }}>{getChatTitle()}</h3>
              <p style={{ color: '#9a9894', fontSize: '12px' }}>
                {typingUsers.length > 0 ? `${typingUsers.join(', ')} est en train d'écrire...` : messages.length > 0 ? `${messages.length} messages` : 'Aucun message'}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button style={{ padding: '10px', color: '#9a9894', background: '#1d1e22', border: '1px solid #32333a', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.18s' }} onClick={() => setSearchQuery('')}>
              <Search style={{ width: '20px', height: '20px' }} />
            </button>
            <button style={{ padding: '10px', color: '#9a9894', background: '#1d1e22', border: '1px solid #32333a', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.18s' }} onClick={handlePhoneCall}>
              <Phone style={{ width: '20px', height: '20px' }} />
            </button>
            <button style={{ padding: '10px', color: '#9a9894', background: '#1d1e22', border: '1px solid #32333a', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.18s' }} onClick={handleVideoCall}>
              <Video style={{ width: '20px', height: '20px' }} />
            </button>
            <button style={{ padding: '10px', color: '#9a9894', background: '#1d1e22', border: '1px solid #32333a', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.18s' }} onClick={toggleRightSidebar}>
              <Users style={{ width: '20px', height: '20px' }} />
            </button>
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowMenu(!showMenu)}
                style={{ padding: '10px', color: '#9a9894', background: '#1d1e22', border: '1px solid #32333a', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.18s' }}
              >
                <MoreVertical style={{ width: '20px', height: '20px' }} />
              </button>
              <AnimatePresence>
                {showMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: '100%',
                      marginTop: '8px',
                      background: '#1d1e22',
                      border: '1px solid #32333a',
                      borderRadius: '12px',
                      padding: '8px',
                      minWidth: '180px',
                      zIndex: 100,
                      boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
                    }}
                  >
                    <button
                      onClick={handleClearChat}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        background: 'transparent',
                        border: 'none',
                        color: '#9a9894',
                        textAlign: 'left',
                        fontSize: '13px',
                        cursor: 'pointer',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        transition: 'all 0.18s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(249,115,22,0.10)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <Trash2 style={{ width: '16px', height: '16px' }} />
                      Effacer le chat
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', position: 'relative' }}>
          {messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#9a9894' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '100px', background: 'linear-gradient(135deg, rgba(249,115,22,0.10) 0%, rgba(249,115,22,0.05) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <MessageSquare style={{ width: '40px', height: '40px', color: '#f97316' }} />
              </div>
              <h4 style={{ fontSize: '18px', fontWeight: 600, color: '#f0efed', marginBottom: '8px' }}>Commencez la conversation</h4>
              <p style={{ fontSize: '14px', color: '#9a9894' }}>Envoyez votre premier message pour commencer à discuter</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {messages.map((message, index) => (
                <motion.div
                  key={message.id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  style={{
                    display: 'flex',
                    gap: '12px',
                    flexDirection: isOwnMessage(message) ? 'row-reverse' : 'row',
                    position: 'relative'
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault()
                    setSelectedMessage(message)
                    setShowMessageMenu(true)
                  }}
                >
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '100px',
                    background: isOwnMessage(message) ? 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)' : '#1d1e22',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontSize: '15px',
                    fontWeight: 600,
                    flexShrink: 0,
                    cursor: 'pointer',
                    boxShadow: isOwnMessage(message) ? '0 4px 14px rgba(249,115,22,0.35)' : 'none'
                  }}>
                    {getAvatar(message.sender_name)}
                  </div>
                  <div style={{
                    maxWidth: '70%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    alignItems: isOwnMessage(message) ? 'flex-end' : 'flex-start'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#9a9894' }}>
                      <span style={{ fontWeight: 600, color: '#f0efed' }}>{message.sender_name}</span>
                      <span>{formatTime(message.created_at)}</span>
                      {message.edited && <span style={{ fontSize: '10px', color: '#9a9894' }}>(modifié)</span>}
                      {isOwnMessage(message) && (
                        <CheckCheck style={{ width: '12px', height: '12px', color: '#22c55e' }} />
                      )}
                    </div>
                    
                    {/* Reply to message */}
                    {message.reply_to && (
                      <div style={{
                        padding: '8px 12px',
                        background: 'rgba(249,115,22,0.10)',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#9a9894',
                        borderLeft: '2px solid #f97316',
                        marginBottom: '4px'
                      }}>
                        <span style={{ fontWeight: 600, color: '#f97316' }}>{message.reply_to_name}</span>: {message.reply_to_content?.substring(0, 50)}...
                      </div>
                    )}
                    
                    <div style={{
                      background: isOwnMessage(message) ? 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)' : '#1d1e22',
                      padding: '14px 18px',
                      borderRadius: '16px',
                      color: '#f0efed',
                      fontSize: '15px',
                      wordBreak: 'break-word',
                      boxShadow: isOwnMessage(message) ? '0 4px 14px rgba(249,115,22,0.35)' : '0 2px 8px rgba(0,0,0,0.2)',
                      position: 'relative'
                    }}>
                      {message.content}
                      
                      {/* Reactions */}
                      {message.reactions && Object.keys(message.reactions).length > 0 && (
                        <div style={{
                          display: 'flex',
                          gap: '4px',
                          marginTop: '8px',
                          flexWrap: 'wrap'
                        }}>
                          {Object.entries(message.reactions).map(([emoji, count]) => (
                            <span key={emoji} style={{
                              background: 'rgba(255,255,255,0.1)',
                              padding: '2px 8px',
                              borderRadius: '100px',
                              fontSize: '12px',
                              cursor: 'pointer'
                            }}>
                              {emoji} {count}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    {/* Message Actions */}
                    <div style={{ display: 'flex', gap: '8px', opacity: 0, transition: 'opacity 0.18s' }} onMouseEnter={(e) => e.currentTarget.style.opacity = '1'} onMouseLeave={(e) => e.currentTarget.style.opacity = '0'}>
                      <button onClick={() => handleReply(message)} style={{ padding: '4px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }} title="Répondre">
                        <Reply style={{ width: '14px', height: '14px' }} />
                      </button>
                      {isOwnMessage(message) && (
                        <button onClick={() => handleEdit(message)} style={{ padding: '4px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }} title="Modifier">
                          <Edit2 style={{ width: '14px', height: '14px' }} />
                        </button>
                      )}
                      <button onClick={() => { setShowReactions(true); setReactionMessageId(message.id) }} style={{ padding: '4px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }} title="Réagir">
                        <Smile style={{ width: '14px', height: '14px' }} />
                      </button>
                      <button onClick={() => handleCopyMessage(message)} style={{ padding: '4px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }} title="Copier">
                        <Copy style={{ width: '14px', height: '14px' }} />
                      </button>
                      <button onClick={() => handlePin(message)} style={{ padding: '4px', background: 'transparent', border: 'none', color: pinnedMessages.includes(message.id) ? '#f97316' : '#9a9894', cursor: 'pointer' }} title="Épingler">
                        <Pin style={{ width: '14px', height: '14px' }} />
                      </button>
                      <button onClick={() => handleBookmark(message)} style={{ padding: '4px', background: 'transparent', border: 'none', color: bookmarkedMessages.includes(message.id) ? '#f97316' : '#9a9894', cursor: 'pointer' }} title="Ajouter aux favoris">
                        <Bookmark style={{ width: '14px', height: '14px' }} />
                      </button>
                      {isOwnMessage(message) && (
                        <button onClick={() => handleDelete(message.id)} style={{ padding: '4px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }} title="Supprimer">
                          <Trash2 style={{ width: '14px', height: '14px' }} />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Reply Preview */}
        {replyingTo && (
          <div style={{
            padding: '12px 20px',
            background: 'rgba(249,115,22,0.10)',
            borderTop: '1px solid #32333a',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <Reply style={{ width: '16px', height: '16px', color: '#f97316' }} />
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#f97316' }}>{replyingTo.sender_name}</span>
              <p style={{ fontSize: '13px', color: '#9a9894' }}>{replyingTo.content?.substring(0, 50)}...</p>
            </div>
            <button onClick={() => setReplyingTo(null)} style={{ padding: '4px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }}>
              <X style={{ width: '16px', height: '16px' }} />
            </button>
          </div>
        )}

        {/* Input Area */}
        <div style={{ padding: '20px', borderTop: '1px solid #32333a', background: '#16171a' }}>
          {selectedFile && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              background: '#1d1e22',
              borderRadius: '12px',
              marginBottom: '12px',
              border: '1px solid #32333a'
            }}>
              {getFileIcon(selectedFile.type)}
              <span style={{ fontSize: '13px', color: '#f0efed', flex: 1 }}>{selectedFile.name}</span>
              <button
                onClick={() => setSelectedFile(null)}
                style={{ padding: '6px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer', borderRadius: '8px' }}
              >
                <X style={{ width: '18px', height: '18px' }} />
              </button>
            </div>
          )}
          
          {isRecording && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              background: 'rgba(239,68,68,0.10)',
              borderRadius: '12px',
              marginBottom: '12px',
              border: '1px solid rgba(239,68,68,0.30)'
            }}>
              <div style={{ width: '12px', height: '12px', background: '#ef4444', borderRadius: '100%', animation: 'pulse 1s infinite' }} />
              <span style={{ fontSize: '13px', color: '#ef4444', fontWeight: 600 }}>Enregistrement en cours... {formatRecordingTime(recordingTime)}</span>
              <button onClick={handleVoiceRecord} style={{ padding: '6px', background: '#ef4444', border: 'none', color: '#fff', cursor: 'pointer', borderRadius: '8px', fontSize: '12px', fontWeight: 600 }}>
                Arrêter
              </button>
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
            <button
              onClick={() => fileInputRef.current?.click()}
              style={{
                padding: '12px',
                background: '#1d1e22',
                border: '1px solid #32333a',
                borderRadius: '12px',
                color: '#9a9894',
                cursor: 'pointer',
                transition: 'all 0.18s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = '#f97316'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = '#32333a'}
            >
              <Paperclip style={{ width: '20px', height: '20px' }} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              style={{ display: 'none' }}
              onChange={handleFileSelect}
            />
            
            <button
              onClick={handleVoiceRecord}
              style={{
                padding: '12px',
                background: isRecording ? 'rgba(239,68,68,0.10)' : '#1d1e22',
                border: isRecording ? '1px solid rgba(239,68,68,0.30)' : '1px solid #32333a',
                borderRadius: '12px',
                color: isRecording ? '#ef4444' : '#9a9894',
                cursor: 'pointer',
                transition: 'all 0.18s'
              }}
            >
              <Mic style={{ width: '20px', height: '20px' }} />
            </button>
            
            <div style={{ flex: 1, position: 'relative' }}>
              <input
                type="text"
                value={newMessage}
                onChange={(e) => {
                  setNewMessage(e.target.value)
                  handleTyping()
                }}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={editingMessage ? 'Modifier le message...' : replyingTo ? 'Répondre...' : 'Écrire un message...'}
                style={{
                  width: '100%',
                  background: '#1d1e22',
                  border: '1px solid #32333a',
                  borderRadius: '12px',
                  padding: '14px 50px 14px 16px',
                  color: '#f0efed',
                  fontSize: '15px',
                  outline: 'none',
                  transition: 'all 0.18s'
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#f97316'}
                onBlur={(e) => e.currentTarget.style.borderColor = '#32333a'}
              />
              <button
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  padding: '6px',
                  background: 'transparent',
                  border: 'none',
                  color: '#9a9894',
                  cursor: 'pointer',
                  borderRadius: '8px'
                }}
              >
                <Smile style={{ width: '18px', height: '18px' }} />
              </button>
              
              {/* Emoji Picker */}
              <AnimatePresence>
                {showEmojiPicker && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    style={{
                      position: 'absolute',
                      bottom: '100%',
                      right: 0,
                      marginBottom: '8px',
                      background: '#1d1e22',
                      border: '1px solid #32333a',
                      borderRadius: '12px',
                      padding: '12px',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(5, 1fr)',
                      gap: '8px',
                      zIndex: 100,
                      boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
                    }}
                  >
                    {EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => {
                          setNewMessage(prev => prev + emoji)
                          setShowEmojiPicker(false)
                        }}
                        style={{
                          fontSize: '24px',
                          padding: '8px',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          borderRadius: '8px',
                          transition: 'all 0.18s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(249,115,22,0.10)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        {emoji}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSendMessage}
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                border: 'none',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(249,115,22,0.35)'
              }}
            >
              {editingMessage ? <Edit2 style={{ width: '18px', height: '18px' }} /> : <Send style={{ width: '18px', height: '18px' }} />}
              {editingMessage ? 'Modifier' : 'Envoyer'}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Participants */}
      {showRightSidebar && (
        <div style={{ width: '320px', background: '#16171a', borderLeft: '1px solid #32333a', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '20px', borderBottom: '1px solid #32333a' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#f0efed' }}>Participants</h3>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(249,115,22,0.10)', borderRadius: '12px', border: '1px solid rgba(249,115,22,0.30)' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '100px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '15px', fontWeight: 600 }}>
                  {getAvatar(user.username)}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '14px', fontWeight: 500, color: '#f0efed' }}>{user.username}</p>
                  <p style={{ fontSize: '12px', color: '#f97316', fontWeight: 600 }}>En ligne</p>
                </div>
              </div>
              {onlineUsers.filter(u => u !== user.username).map((username, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#1d1e22', borderRadius: '12px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '100px', background: '#1d1e22', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f0efed', fontSize: '14px', fontWeight: 600 }}>
                    {getAvatar(username)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '14px', fontWeight: 500, color: '#f0efed' }}>{username}</p>
                    <p style={{ fontSize: '12px', color: '#22c55e', fontWeight: 600 }}>En ligne</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Panel Overlays */}
      <AnimatePresence>
        {activePanel === 'activity' && <ActivityPanel onClose={() => setActivePanel(null)} />}
        {activePanel === 'teams' && <TeamsPanel onClose={() => setActivePanel(null)} />}
        {activePanel === 'calendar' && <CalendarPanel onClose={() => setActivePanel(null)} />}
        {activePanel === 'files' && <FilesPanel onClose={() => setActivePanel(null)} />}
        {activePanel === 'calls' && <CallsPanel onClose={() => setActivePanel(null)} />}
        {activePanel === 'grid' && <GridPanel onClose={() => setActivePanel(null)} />}
        {activePanel === 'settings' && <SettingsPanel onClose={() => setActivePanel(null)} />}
      </AnimatePresence>
    </div>
  )
}

export default Chat
