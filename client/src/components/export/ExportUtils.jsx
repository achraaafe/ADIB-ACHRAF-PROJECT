// Export utilities for different formats

export const exportToCSV = (data, filename) => {
  if (!data || !Array.isArray(data) || data.length === 0) {
    throw new Error('Invalid data for CSV export')
  }

  const headers = Object.keys(data[0])
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => {
      const value = row[header]
      // Escape quotes and wrap in quotes if contains comma
      const stringValue = String(value ?? '')
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`
      }
      return stringValue
    }).join(','))
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export const exportToJSON = (data, filename) => {
  if (!data) {
    throw new Error('Invalid data for JSON export')
  }

  const jsonContent = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}.json`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export const exportToExcel = async (data, filename) => {
  // This is a simplified version - in production, use a library like xlsx
  if (!data || !Array.isArray(data) || data.length === 0) {
    throw new Error('Invalid data for Excel export')
  }

  // Convert to CSV as a fallback (Excel can open CSV files)
  exportToCSV(data, filename)
}

export const exportToPDF = async (data, filename) => {
  // This is a placeholder - in production, use a library like jsPDF or react-pdf
  console.log('PDF export requires additional library (jsPDF or react-pdf)')
  console.log('Data:', data)
  console.log('Filename:', filename)
  
  // For now, export as JSON as fallback
  exportToJSON(data, filename)
}

export const exportToImage = (element, filename) => {
  // This is a placeholder - in production, use a library like html2canvas
  console.log('Image export requires additional library (html2canvas)')
  console.log('Element:', element)
  console.log('Filename:', filename)
}

export const exportData = (format, data, filename) => {
  switch (format.toLowerCase()) {
    case 'csv':
      return exportToCSV(data, filename)
    case 'json':
      return exportToJSON(data, filename)
    case 'excel':
    case 'xlsx':
      return exportToExcel(data, filename)
    case 'pdf':
      return exportToPDF(data, filename)
    case 'image':
    case 'png':
    case 'jpg':
      return exportToImage(data, filename)
    default:
      throw new Error(`Unsupported export format: ${format}`)
  }
}

export default {
  exportToCSV,
  exportToJSON,
  exportToExcel,
  exportToPDF,
  exportToImage,
  exportData
}
