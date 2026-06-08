import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, GripVertical, Settings, Layout, BarChart3, Users, Activity, Calendar, TrendingUp, Save, Eye, Edit } from 'lucide-react'

const DashboardBuilder = ({ onSave, onPreview }) => {
  const [widgets, setWidgets] = useState([
    { id: 1, type: 'stats', title: 'Total Users', value: '1,234', icon: Users, size: 'small' },
    { id: 2, type: 'stats', title: 'Active Sessions', value: '456', icon: Activity, size: 'small' },
    { id: 3, type: 'chart', title: 'Traffic Overview', chartType: 'line', size: 'large' },
    { id: 4, type: 'stats', title: 'Revenue', value: '$12,345', icon: TrendingUp, size: 'small' },
    { id: 5, type: 'list', title: 'Recent Activity', size: 'medium' },
    { id: 6, type: 'calendar', title: 'Schedule', size: 'medium' }
  ])
  const [isEditing, setIsEditing] = useState(false)
  const [draggedWidget, setDraggedWidget] = useState(null)
  const [previewMode, setPreviewMode] = useState(false)

  const widgetTypes = [
    { type: 'stats', icon: BarChart3, label: 'Statistics' },
    { type: 'chart', icon: Layout, label: 'Chart' },
    { type: 'list', icon: Users, label: 'List' },
    { type: 'calendar', icon: Calendar, label: 'Calendar' },
    { type: 'activity', icon: Activity, label: 'Activity Feed' }
  ]

  const sizes = [
    { value: 'small', label: 'Small', width: '1fr' },
    { value: 'medium', label: 'Medium', width: '1fr 1fr' },
    { value: 'large', label: 'Large', width: '1fr 1fr 1fr' }
  ]

  const addWidget = (type) => {
    const newWidget = {
      id: Date.now(),
      type,
      title: `New ${type}`,
      size: 'medium'
    }
    setWidgets([...widgets, newWidget])
  }

  const removeWidget = (id) => {
    setWidgets(widgets.filter(w => w.id !== id))
  }

  const updateWidget = (id, updates) => {
    setWidgets(widgets.map(w => w.id === id ? { ...w, ...updates } : w))
  }

  const handleDragStart = (e, widget) => {
    setDraggedWidget(widget)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e, targetWidget) => {
    e.preventDefault()
    if (!draggedWidget || draggedWidget.id === targetWidget.id) return

    const newWidgets = [...widgets]
    const draggedIndex = newWidgets.findIndex(w => w.id === draggedWidget.id)
    const targetIndex = newWidgets.findIndex(w => w.id === targetWidget.id)

    newWidgets.splice(draggedIndex, 1)
    newWidgets.splice(targetIndex, 0, draggedWidget)

    setWidgets(newWidgets)
    setDraggedWidget(null)
  }

  const renderWidget = (widget) => {
    const WidgetIcon = widget.icon || Layout

    switch (widget.type) {
      case 'stats':
        return (
          <div className="bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <WidgetIcon className="w-6 h-6 text-primary" />
              {isEditing && (
                <button
                  onClick={() => removeWidget(widget.id)}
                  className="p-1 hover:bg-red-500/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              )}
            </div>
            <h3 className="text-gray-400 text-sm mb-2">{widget.title}</h3>
            <div className="text-3xl font-bold text-white">{widget.value || '0'}</div>
          </div>
        )

      case 'chart':
        return (
          <div className="bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">{widget.title}</h3>
              {isEditing && (
                <button
                  onClick={() => removeWidget(widget.id)}
                  className="p-1 hover:bg-red-500/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              )}
            </div>
            <div className="h-48 bg-gray-900/50 rounded-xl flex items-center justify-center">
              <Layout className="w-12 h-12 text-gray-600" />
            </div>
          </div>
        )

      case 'list':
        return (
          <div className="bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">{widget.title}</h3>
              {isEditing && (
                <button
                  onClick={() => removeWidget(widget.id)}
                  className="p-1 hover:bg-red-500/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              )}
            </div>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-xl">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                    <Users className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-white">Item {i}</div>
                    <div className="text-xs text-gray-400">Description</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )

      case 'calendar':
        return (
          <div className="bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">{widget.title}</h3>
              {isEditing && (
                <button
                  onClick={() => removeWidget(widget.id)}
                  className="p-1 hover:bg-red-500/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              )}
            </div>
            <div className="h-48 bg-gray-900/50 rounded-xl flex items-center justify-center">
              <Calendar className="w-12 h-12 text-gray-600" />
            </div>
          </div>
        )

      default:
        return (
          <div className="bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">{widget.title}</h3>
              {isEditing && (
                <button
                  onClick={() => removeWidget(widget.id)}
                  className="p-1 hover:bg-red-500/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              )}
            </div>
            <div className="h-48 bg-gray-900/50 rounded-xl flex items-center justify-center">
              <Layout className="w-12 h-12 text-gray-600" />
            </div>
          </div>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard Builder</h1>
          <p className="text-gray-400">Customize your dashboard layout</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-xl transition-colors flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            {previewMode ? 'Edit' : 'Preview'}
          </button>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-xl transition-colors flex items-center gap-2"
          >
            <Edit className="w-4 h-4" />
            {isEditing ? 'Done' : 'Edit'}
          </button>
          <button
            onClick={() => onSave(widgets)}
            className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-xl transition-colors flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
        </div>
      </div>

      {/* Widget Palette */}
      {isEditing && !previewMode && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800/50 backdrop-blur-lg border border-gray-700 rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Add Widgets</h3>
          <div className="flex gap-4 flex-wrap">
            {widgetTypes.map((wt) => (
              <button
                key={wt.type}
                onClick={() => addWidget(wt.type)}
                className="flex items-center gap-2 px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl transition-colors"
              >
                <wt.icon className="w-5 h-5 text-primary" />
                <span className="text-white">{wt.label}</span>
                <Plus className="w-4 h-4 text-gray-400" />
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {widgets.map((widget) => (
            <motion.div
              key={widget.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              draggable={isEditing && !previewMode}
              onDragStart={(e) => handleDragStart(e, widget)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, widget)}
              className={isEditing && !previewMode ? 'cursor-move' : ''}
              style={{
                gridColumn: widget.size === 'large' ? 'span 3' : widget.size === 'medium' ? 'span 2' : 'span 1'
              }}
            >
              {isEditing && !previewMode && (
                <div className="absolute top-2 left-2 z-10">
                  <GripVertical className="w-5 h-5 text-gray-400" />
                </div>
              )}
              {renderWidget(widget)}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Empty State */}
      {widgets.length === 0 && (
        <div className="text-center py-16">
          <Layout className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No widgets yet</h3>
          <p className="text-gray-400 mb-6">Add widgets to build your dashboard</p>
          <button
            onClick={() => addWidget('stats')}
            className="px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl transition-colors"
          >
            <Plus className="w-5 h-5 inline mr-2" />
            Add First Widget
          </button>
        </div>
      )}
    </div>
  )
}

export default DashboardBuilder
