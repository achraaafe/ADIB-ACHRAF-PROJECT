import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useNotification } from '../hooks/useNotification'
import { Calendar, Clock, Plus, Save, ArrowLeft, Shield, Trash2 } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import AnimatedBackground from '../components/animations/AnimatedBackground'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
]

function TimetableBuilder() {
  const { user } = useAuth()
  const { isDark } = useTheme()
  const navigate = useNavigate()
  const { classId } = useParams()
  const { notification, showNotification } = useNotification()
  
  const [classData, setClassData] = useState(null)
  const [timetables, setTimetables] = useState([])
  const [policies, setPolicies] = useState([])
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [addEntryDialog, setAddEntryDialog] = useState({ open: false, day: '', time: '' })

  useEffect(() => {
    if (classId) {
      fetchClass()
      fetchTimetables()
      fetchPolicies()
    }
  }, [classId])

  const fetchClass = async () => {
    try {
      const response = await axios.get(`/api/classes/${classId}`)
      setClassData(response.data)
    } catch (err) {
      console.error('Error fetching class:', err)
    }
  }

  const fetchTimetables = async () => {
    try {
      const response = await axios.get(`/api/timetables/class/${classId}`)
      setTimetables(response.data)
    } catch (err) {
      console.error('Error fetching timetables:', err)
    }
  }

  const fetchPolicies = async () => {
    try {
      const response = await axios.get('/api/policies')
      setPolicies(response.data)
    } catch (err) {
      console.error('Error fetching policies:', err)
    }
  }

  const getTimetableForSlot = (day, time) => {
    return timetables.find(t => t.day_of_week === day && t.start_time === time)
  }

  const handleAddEntry = async (day, time, policyId, subject) => {
    try {
      await axios.post('/api/timetables', {
        class_id: parseInt(classId),
        day_of_week: day,
        start_time: time,
        end_time: `${parseInt(time) + 1}:00`,
        policy_id: policyId || null,
        subject: subject || ''
      })
      showNotification('success', 'Timetable entry added')
      setAddEntryDialog({ open: false, day: '', time: '' })
      fetchTimetables()
    } catch (err) {
      showNotification('error', 'Failed to add timetable entry')
    }
  }

  const handleDeleteEntry = async (entryId) => {
    try {
      await axios.delete(`/api/timetables/${entryId}`)
      showNotification('success', 'Timetable entry deleted')
      fetchTimetables()
    } catch (err) {
      showNotification('error', 'Failed to delete timetable entry')
    }
  }

  return (
    <div className="min-h-screen bg-darker">
      <AnimatedBackground />
      
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass border-b border-white/10 relative z-10"
      >
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/admin')}
              className="btn-secondary"
            >
              <ArrowLeft className="w-4 h-4" />
            </motion.button>
            <div>
              <motion.h1 className="text-2xl font-bold gradient-text">
                Timetable Builder
              </motion.h1>
              <p className="text-gray-400 text-sm">
                {classData?.name || 'Loading...'}
              </p>
            </div>
          </div>
          <Button icon={Save}>
            Save Timetable
          </Button>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8 relative z-10">
        <Card className="p-6 overflow-x-auto">
          <div className="min-w-[800px]">
            {/* Header Row */}
            <div className="grid grid-cols-8 gap-2 mb-4">
              <div className="font-bold text-gray-400">Time</div>
              {DAYS.map(day => (
                <div key={day} className="font-bold text-gray-400 text-center">
                  {day.slice(0, 3)}
                </div>
              ))}
            </div>

            {/* Time Slots */}
            {TIME_SLOTS.map(time => (
              <div key={time} className="grid grid-cols-8 gap-2 mb-2">
                <div className="text-gray-400 text-sm py-2">{time}</div>
                {DAYS.map(day => {
                  const entry = getTimetableForSlot(day, time)
                  return (
                    <motion.div
                      key={`${day}-${time}`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedSlot({ day, time })}
                      className={`p-2 rounded-lg border cursor-pointer transition-all ${
                        entry 
                          ? 'bg-primary/20 border-primary/50' 
                          : 'bg-white/5 border-white/10 hover:border-white/30'
                      }`}
                    >
                      {entry ? (
                        <div className="text-xs">
                          <div className="font-semibold text-primary">{entry.subject || 'Class'}</div>
                          {entry.policy && (
                            <Badge variant="info" className="mt-1 text-[10px]">
                              {entry.policy.name}
                            </Badge>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteEntry(entry.id)
                            }}
                            className="mt-1 text-danger hover:text-danger/80"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="text-xs text-gray-500 text-center py-2">
                          <Plus className="w-4 h-4 mx-auto" />
                        </div>
                      )}
                    </motion.div>
                  )
                })}
              </div>
            ))}
          </div>
        </Card>

        {/* Selected Slot Dialog */}
        {selectedSlot && (
          <Modal
            isOpen={!!selectedSlot}
            onClose={() => setSelectedSlot(null)}
            title={`Add Entry - ${selectedSlot.day} at ${selectedSlot.time}`}
          >
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Subject</label>
                <input
                  type="text"
                  placeholder="e.g., Mathematics"
                  className="input-field"
                  onChange={(e) => setAddEntryDialog({ ...addEntryDialog, subject: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Policy (Optional)</label>
                <select
                  className="input-field"
                  onChange={(e) => setAddEntryDialog({ ...addEntryDialog, policyId: e.target.value })}
                >
                  <option value="">No Policy</option>
                  {policies.map(policy => (
                    <option key={policy.id} value={policy.id}>
                      {policy.name} ({policy.mode})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleAddEntry(
                    selectedSlot.day,
                    selectedSlot.time,
                    addEntryDialog.policyId,
                    addEntryDialog.subject
                  )}
                  className="flex-1"
                  icon={Plus}
                >
                  Add Entry
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setSelectedSlot(null)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </main>
    </div>
  )
}

export default TimetableBuilder
