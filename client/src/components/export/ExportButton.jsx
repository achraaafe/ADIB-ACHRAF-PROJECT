import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, FileText, Table, Image as ImageIcon, ChevronDown, Check } from 'lucide-react'

const ExportButton = ({ data, filename = 'export', onExport, formats = ['pdf', 'excel', 'csv'] }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [exporting, setExporting] = useState(null)

  const formatIcons = {
    pdf: FileText,
    excel: Table,
    csv: Table,
    image: ImageIcon
  }

  const formatLabels = {
    pdf: 'PDF Document',
    excel: 'Excel Spreadsheet',
    csv: 'CSV File',
    image: 'Image'
  }

  const handleExport = async (format) => {
    setExporting(format)
    try {
      if (onExport) {
        await onExport(format, data, filename)
      } else {
        // Default export logic
        console.log(`Exporting ${format} for ${filename}`, data)
      }
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setExporting(null)
      setIsOpen(false)
    }
  }

  return (
    <div className="relative">
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-xl transition-colors"
      >
        <Download className="w-4 h-4" />
        <span>Export</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute right-0 top-full mt-2 w-56 bg-gray-800/95 backdrop-blur-lg border border-gray-700 rounded-xl shadow-2xl overflow-hidden z-50"
          >
            {formats.map((format) => {
              const Icon = formatIcons[format] || FileText
              const isExporting = exporting === format

              return (
                <motion.button
                  key={format}
                  onClick={() => !isExporting && handleExport(format)}
                  disabled={isExporting}
                  className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-700/50 transition-colors disabled:opacity-50"
                  whileHover={{ x: 4 }}
                >
                  <div className={`w-8 h-8 rounded-lg bg-gray-900/50 flex items-center justify-center ${isExporting ? 'text-primary' : 'text-gray-400'}`}>
                    {isExporting ? (
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium text-white">{formatLabels[format] || format.toUpperCase()}</div>
                    <div className="text-xs text-gray-400">{format.toUpperCase()}</div>
                  </div>
                  {!isExporting && <Check className="w-4 h-4 text-gray-500" />}
                </motion.button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ExportButton
