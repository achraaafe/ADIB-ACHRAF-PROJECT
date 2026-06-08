import React from 'react'
import { motion } from 'framer-motion'
import { 
  Inbox, 
  Search, 
  FileText, 
  Users, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Zap,
  Shield,
  Globe,
  Database,
  Settings
} from 'lucide-react'

const EmptyState = ({ 
  icon: Icon = Inbox, 
  title = 'Aucune donnée', 
  description = 'Il n\'y a aucune donnée à afficher pour le moment.',
  action = null,
  variant = 'default'
}) => {
  const variants = {
    default: 'text-gray-400',
    primary: 'text-primary',
    secondary: 'text-secondary',
    accent: 'text-accent',
    success: 'text-success',
    warning: 'text-warning',
    error: 'text-error',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
        className="mb-6"
      >
        <div className={`w-24 h-24 rounded-full bg-white/5 flex items-center justify-center ${variants[variant]}`}>
          <Icon size={48} />
        </div>
      </motion.div>
      
      <h3 className="text-xl font-semibold text-gray-300 mb-2">{title}</h3>
      <p className="text-gray-500 max-w-md mb-6">{description}</p>
      
      {action && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {action}
        </motion.div>
      )}
    </motion.div>
  )
}

// Pre-configured empty states for common scenarios
export const NoRequests = ({ onAction }) => (
  <EmptyState
    icon={FileText}
    title="Aucune demande"
    description="Vous n'avez pas encore de demandes d'accès. Créez votre première demande pour commencer."
    action={onAction}
  />
)

export const NoResults = ({ searchTerm }) => (
  <EmptyState
    icon={Search}
    title="Aucun résultat"
    description={`Aucun résultat trouvé pour "${searchTerm}". Essayez avec d'autres termes.`}
  />
)

export const NoUsers = ({ onAction }) => (
  <EmptyState
    icon={Users}
    title="Aucun utilisateur"
    description="Aucun utilisateur n'est enregistré pour le moment."
    action={onAction}
  />
)

export const NoSessions = () => (
  <EmptyState
    icon={Clock}
    title="Aucune session active"
    description="Il n'y a aucune session d'accès active pour le moment."
  />
)

export const NoNotifications = () => (
  <EmptyState
    icon={Zap}
    title="Aucune notification"
    description="Vous n'avez aucune notification pour le moment."
  />
)

export const NoPolicies = ({ onAction }) => (
  <EmptyState
    icon={Shield}
    title="Aucune politique"
    description="Aucune politique d'accès n'a été configurée."
    action={onAction}
  />
)

export const NoNetworkDevices = ({ onAction }) => (
  <EmptyState
    icon={Globe}
    title="Aucun périphérique réseau"
    description="Aucun périphérique réseau n'est connecté."
    action={onAction}
  />
)

export const NoData = () => (
  <EmptyState
    icon={Database}
    title="Aucune donnée disponible"
    description="Les données ne sont pas disponibles pour le moment."
  />
)

export const NoSettings = () => (
  <EmptyState
    icon={Settings}
    title="Aucun paramètre"
    description="Aucun paramètre n'a été configuré."
  />
)

export const ErrorState = ({ message, onRetry }) => (
  <EmptyState
    icon={AlertCircle}
    title="Une erreur s'est produite"
    description={message || "Une erreur inattendue s'est produite. Veuillez réessayer."}
    action={onRetry}
    variant="error"
  />
)

export const SuccessState = ({ message, onAction }) => (
  <EmptyState
    icon={CheckCircle}
    title="Opération réussie"
    description={message || "L'opération a été effectuée avec succès."}
    action={onAction}
    variant="success"
  />
)

export default EmptyState
