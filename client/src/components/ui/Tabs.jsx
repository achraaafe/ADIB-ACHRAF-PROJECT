import React from 'react'

const TabsContext = React.createContext({
  value: '',
  onValueChange: () => {}
})

const Tabs = ({ value, onValueChange, children, className = '' }) => {
  return (
    <TabsContext.Provider value={{ value, onValueChange }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}

const TabsList = ({ children, className = '' }) => {
  return (
    <div className={`flex ${className}`}>
      {children}
    </div>
  )
}

const TabsTrigger = ({ value, children, className = '' }) => {
  const context = React.useContext(TabsContext)
  const isActive = context.value === value

  return (
    <button
      onClick={() => context.onValueChange(value)}
      className={`px-4 py-2 rounded-lg transition-colors ${
        isActive ? 'bg-primary text-white' : 'text-gray-400 hover:text-white'
      } ${className}`}
    >
      {children}
    </button>
  )
}

const TabsContent = ({ value, children, className = '' }) => {
  const context = React.useContext(TabsContext)
  const isActive = context.value === value

  if (!isActive) return null

  return (
    <div className={className}>
      {children}
    </div>
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
