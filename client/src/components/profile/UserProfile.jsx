import { useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, Edit3, MapPin, Calendar, Link as LinkIcon, Shield, Award, Star, Settings, Mail, Phone, Globe, Briefcase, GraduationCap, Users, FileText } from 'lucide-react'

const UserProfile = ({ user, isEditable = false, onEdit, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editedUser, setEditedUser] = useState(user)

  const handleSave = () => {
    onUpdate(editedUser)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditedUser(user)
    setIsEditing(false)
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-primary/20 to-primary/10 rounded-3xl p-8 mb-6 border border-primary/30"
      >
        <div className="flex flex-col md:flex-row items-center gap-6">
          {/* Avatar */}
          <div className="relative group">
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center shadow-2xl">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <span className="text-5xl font-bold text-white">{user.name?.[0] || 'U'}</span>
              )}
            </div>
            {isEditable && (
              <button className="absolute bottom-0 right-0 w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-lg hover:bg-primary-dark transition-colors">
                <Camera className="w-5 h-5 text-white" />
              </button>
            )}
          </div>

          {/* User Info */}
          <div className="flex-1 text-center md:text-left">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-white">{user.name}</h1>
              {user.verified && (
                <Shield className="w-6 h-6 text-primary" />
              )}
            </div>
            <p className="text-gray-300 mb-4">{user.bio || 'No bio yet'}</p>
            
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              {user.role && (
                <span className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium">
                  {user.role}
                </span>
              )}
              {user.level && (
                <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm font-medium">
                  Level {user.level}
                </span>
              )}
              {user.badges && user.badges.length > 0 && (
                <div className="flex gap-1">
                  {user.badges.slice(0, 3).map((badge, i) => (
                    <div key={i} className="w-6 h-6 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
                      <Award className="w-3 h-3 text-white" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          {isEditable && (
            <div className="flex gap-2">
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-xl transition-colors flex items-center gap-2"
              >
                <Edit3 className="w-4 h-4" />
                Edit Profile
              </button>
              <button className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-xl transition-colors">
                <Settings className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Profile Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
      >
        {[
          { label: 'Followers', value: user.followers || 0, icon: Users },
          { label: 'Following', value: user.following || 0, icon: Users },
          { label: 'Posts', value: user.posts || 0, icon: FileText },
          { label: 'Reputation', value: user.reputation || 0, icon: Star }
        ].map((stat, i) => (
          <div key={i} className="bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-2xl p-4 text-center">
            <stat.icon className="w-6 h-6 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">{stat.value}</div>
            <div className="text-sm text-gray-400">{stat.label}</div>
          </div>
        ))}
      </motion.div>

      {/* Profile Details */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-2xl p-6 mb-6"
      >
        <h2 className="text-xl font-bold text-white mb-4">About</h2>
        
        <div className="space-y-4">
          {user.email && (
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-gray-400" />
              <span className="text-gray-300">{user.email}</span>
            </div>
          )}
          {user.location && (
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-gray-400" />
              <span className="text-gray-300">{user.location}</span>
            </div>
          )}
          {user.joinedDate && (
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <span className="text-gray-300">Joined {new Date(user.joinedDate).toLocaleDateString()}</span>
            </div>
          )}
          {user.website && (
            <div className="flex items-center gap-3">
              <LinkIcon className="w-5 h-5 text-gray-400" />
              <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                {user.website}
              </a>
            </div>
          )}
          {user.company && (
            <div className="flex items-center gap-3">
              <Briefcase className="w-5 h-5 text-gray-400" />
              <span className="text-gray-300">{user.company}</span>
            </div>
          )}
          {user.education && (
            <div className="flex items-center gap-3">
              <GraduationCap className="w-5 h-5 text-gray-400" />
              <span className="text-gray-300">{user.education}</span>
            </div>
          )}
        </div>
      </motion.div>

      {/* Achievements */}
      {user.achievements && user.achievements.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-2xl p-6"
        >
          <h2 className="text-xl font-bold text-white mb-4">Achievements</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {user.achievements.map((achievement, i) => (
              <div key={i} className="text-center">
                <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
                  <achievement.icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-sm text-white font-medium">{achievement.name}</div>
                <div className="text-xs text-gray-400">{achievement.description}</div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default UserProfile
