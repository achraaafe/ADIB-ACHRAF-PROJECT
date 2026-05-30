import { motion } from 'framer-motion'

export const CardSkeleton = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="glass rounded-xl p-6 border border-white/10"
  >
    <div className="animate-pulse">
      <div className="h-4 bg-white/10 rounded w-1/3 mb-4" />
      <div className="h-3 bg-white/5 rounded w-2/3 mb-2" />
      <div className="h-3 bg-white/5 rounded w-1/2" />
    </div>
  </motion.div>
)

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: i * 0.05 }}
        className="glass rounded-lg p-4 border border-white/10 animate-pulse"
      >
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 bg-white/10 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-white/10 rounded w-1/3" />
            <div className="h-3 bg-white/5 rounded w-2/3" />
          </div>
        </div>
      </motion.div>
    ))}
  </div>
)

export const ListSkeleton = ({ items = 5 }) => (
  <div className="space-y-2">
    {Array.from({ length: items }).map((_, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: i * 0.05 }}
        className="h-16 bg-white/5 rounded-lg animate-pulse"
      />
    ))}
  </div>
)

export const WidgetSkeleton = () => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="glass rounded-2xl p-6 border border-white/10 animate-pulse"
  >
    <div className="flex items-center justify-between mb-4">
      <div className="h-8 w-8 bg-white/10 rounded-lg" />
      <div className="h-6 w-20 bg-white/10 rounded" />
    </div>
    <div className="space-y-3">
      <div className="h-12 bg-white/5 rounded-lg" />
      <div className="h-4 bg-white/5 rounded w-3/4" />
    </div>
  </motion.div>
)

export const PageSkeleton = () => (
  <div className="space-y-6">
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-32 bg-white/5 rounded-2xl animate-pulse"
    />
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <WidgetSkeleton key={i} />
      ))}
    </div>
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="h-96 bg-white/5 rounded-2xl animate-pulse"
    />
  </div>
)

export default CardSkeleton
