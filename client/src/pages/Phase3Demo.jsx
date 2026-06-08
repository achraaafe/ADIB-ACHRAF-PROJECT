import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs'
import UsagePrediction from '../components/ml/UsagePrediction'
import SmartRecommendations from '../components/ml/SmartRecommendations'
import AnomalyDetection from '../components/ml/AnomalyDetection'
import ChatbotAssistant from '../components/ml/ChatbotAssistant'
import AutoOptimization from '../components/ml/AutoOptimization'
import ScheduledTasks from '../components/automation/ScheduledTasks'
import WebhookIntegrations from '../components/automation/WebhookIntegrations'
import TeamCollaboration from '../components/social/TeamCollaboration'
import AuditTrail from '../components/enterprise/AuditTrail'
import ApprovalWorkflows from '../components/enterprise/ApprovalWorkflows'
import SSOIntegration from '../components/enterprise/SSOIntegration'

const Phase3Demo = () => {
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('ml')

  // Sample data for components
  const sampleUsageData = [45, 52, 38, 65, 72, 58, 80, 95, 88, 75, 62, 55, 48, 70]
  const sampleUserData = {
    lastPasswordChange: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    loginPattern: Array.from({ length: 100 }, () => ({ hour: Math.floor(Math.random() * 24) }))
  }
  const sampleSystemData = {
    cpuUsage: 85,
    storageUsage: 75
  }

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-white mb-2">Phase 3 Features Demo</h1>
          <p className="text-gray-400">AI/ML, Automation, Social & Enterprise Features</p>
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-gray-800 border border-gray-700 p-1 rounded-lg">
            <TabsTrigger value="ml" className="data-[state=active]:bg-primary">AI & ML</TabsTrigger>
            <TabsTrigger value="automation" className="data-[state=active]:bg-primary">Automation</TabsTrigger>
            <TabsTrigger value="social" className="data-[state=active]:bg-primary">Social</TabsTrigger>
            <TabsTrigger value="enterprise" className="data-[state=active]:bg-primary">Enterprise</TabsTrigger>
          </TabsList>

          {/* AI & ML Tab */}
          <TabsContent value="ml" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <UsagePrediction data={sampleUsageData} />
              <SmartRecommendations 
                userData={sampleUserData} 
                systemData={sampleSystemData}
                onAction={(action) => console.log('Action:', action)}
              />
              <AnomalyDetection 
                data={sampleUsageData}
                onResolve={(anomaly) => console.log('Resolved:', anomaly)}
                onInvestigate={(anomaly) => console.log('Investigating:', anomaly)}
              />
              <AutoOptimization 
                systemData={sampleSystemData}
                onOptimize={(id) => console.log('Optimized:', id)}
              />
            </div>
          </TabsContent>

          {/* Automation Tab */}
          <TabsContent value="automation" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ScheduledTasks 
                onTaskCreate={() => console.log('Task created')}
                onTaskUpdate={(id) => console.log('Task updated:', id)}
                onTaskDelete={(id) => console.log('Task deleted:', id)}
              />
              <WebhookIntegrations 
                onWebhookCreate={() => console.log('Webhook created')}
                onWebhookUpdate={(id) => console.log('Webhook updated:', id)}
                onWebhookDelete={(id) => console.log('Webhook deleted:', id)}
                onTest={(webhook) => console.log('Testing webhook:', webhook)}
              />
            </div>
          </TabsContent>

          {/* Social Tab */}
          <TabsContent value="social" className="space-y-6">
            <TeamCollaboration 
              onTeamCreate={() => console.log('Team created')}
              onTeamJoin={(id) => console.log('Joined team:', id)}
            />
          </TabsContent>

          {/* Enterprise Tab */}
          <TabsContent value="enterprise" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SSOIntegration 
                onConfigure={(id) => console.log('SSO configured:', id)}
                onTest={(provider) => console.log('Testing SSO:', provider)}
                onRemove={(id) => console.log('SSO removed:', id)}
              />
              <AuditTrail 
                onExport={() => console.log('Exporting audit trail')}
                onFilter={(filters) => console.log('Filtering:', filters)}
              />
              <ApprovalWorkflows 
                onApprove={(id) => console.log('Approved:', id)}
                onReject={(id, reason) => console.log('Rejected:', id, reason)}
                onCreate={() => console.log('Request created')}
              />
            </div>
          </TabsContent>
        </Tabs>

        {/* Chatbot Button */}
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-primary to-accent rounded-full shadow-lg flex items-center justify-center z-40"
        >
          <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </motion.button>

        {/* Chatbot */}
        <ChatbotAssistant
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          onMinimize={() => setIsChatOpen(false)}
        />
      </div>
    </div>
  )
}

export default Phase3Demo
