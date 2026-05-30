import { useState } from 'react'
import { motion } from 'framer-motion'
import { FileText, Image, Music, Video, Folder, Upload, Search, X, Download, Share2, Trash2, Star } from 'lucide-react'

function FilesPanel({ onClose }) {
  const [files] = useState([
    { id: 1, name: 'Document projet.pdf', type: 'pdf', size: '2.4 MB', date: 'Il y a 2 heures', icon: FileText, color: '#ef4444' },
    { id: 2, name: 'Design mockup.png', type: 'image', size: '5.1 MB', date: 'Il y a 1 jour', icon: Image, color: '#22c55e' },
    { id: 3, name: 'Présentation.pptx', type: 'presentation', size: '8.7 MB', date: 'Il y a 2 jours', icon: FileText, color: '#f97316' },
    { id: 4, name: 'Audio message.mp3', type: 'audio', size: '1.2 MB', date: 'Il y a 3 jours', icon: Music, color: '#3b82f6' },
    { id: 5, name: 'Video demo.mp4', type: 'video', size: '45.3 MB', date: 'Il y a 5 jours', icon: Video, color: '#a855f7' },
    { id: 6, name: 'Rapport final.docx', type: 'document', size: '3.8 MB', date: 'Il y a 1 semaine', icon: FileText, color: '#f97316' },
  ])

  const [folders] = useState([
    { id: 1, name: 'Projets', count: 24, color: '#f97316' },
    { id: 2, name: 'Designs', count: 15, color: '#22c55e' },
    { id: 3, name: 'Documents', count: 32, color: '#3b82f6' },
    { id: 4, name: 'Médias', count: 18, color: '#a855f7' },
  ])

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: '#0e0f11',
        fontFamily: '"Outfit", sans-serif',
        zIndex: 1000,
        display: 'flex'
      }}
    >
      {/* Sidebar */}
      <div style={{ width: '72px', background: '#1d1e22', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0', gap: '16px', borderRight: '1px solid #32333a' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '20px', marginBottom: '20px', boxShadow: '0 4px 14px rgba(249,115,22,0.35)' }}>
          T
        </div>
        <button
          onClick={onClose}
          style={{ padding: '14px', borderRadius: '12px', background: 'rgba(249,115,22,0.20)', color: '#f97316', cursor: 'pointer', border: 'none' }}
        >
          <FileText style={{ width: '24px', height: '24px' }} />
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ background: '#16171a', borderBottom: '1px solid #32333a', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <FileText style={{ width: '24px', height: '24px', color: '#f97316' }} />
            <h2 style={{ color: '#f0efed', fontWeight: 600, fontSize: '20px' }}>Fichiers</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button style={{ padding: '10px 16px', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 14px rgba(249,115,22,0.35)' }}>
              <Upload style={{ width: '18px', height: '18px' }} />
              Téléverser
            </button>
            <button onClick={onClose} style={{ padding: '8px', background: 'transparent', border: 'none', color: '#9a9894', cursor: 'pointer' }}>
              <X style={{ width: '24px', height: '24px' }} />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div style={{ padding: '20px 24px' }}>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              placeholder="Rechercher des fichiers..."
              style={{
                width: '100%',
                background: '#1d1e22',
                padding: '12px 16px 12px 44px',
                borderRadius: '12px',
                fontSize: '14px',
                color: '#f0efed',
                border: '1px solid #32333a',
                outline: 'none'
              }}
            />
            <Search style={{ width: '18px', height: '18px', color: '#9a9894', position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 24px 24px' }}>
          {/* Folders */}
          <div style={{ marginBottom: '32px' }}>
            <h4 style={{ color: '#f0efed', fontWeight: 600, fontSize: '14px', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Dossiers</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
              {folders.map((folder, index) => (
                <motion.div
                  key={folder.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  style={{
                    padding: '20px',
                    background: '#1d1e22',
                    borderRadius: '12px',
                    border: '1px solid #32333a',
                    cursor: 'pointer',
                    transition: 'all 0.18s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = folder.color}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = '#32333a'}
                >
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${folder.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                    <Folder style={{ width: '24px', height: '24px', color: folder.color }} />
                  </div>
                  <h5 style={{ color: '#f0efed', fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>{folder.name}</h5>
                  <p style={{ color: '#9a9894', fontSize: '13px' }}>{folder.count} fichiers</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Recent Files */}
          <div>
            <h4 style={{ color: '#f0efed', fontWeight: 600, fontSize: '14px', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Fichiers récents</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {files.map((file, index) => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '16px',
                    background: '#1d1e22',
                    borderRadius: '12px',
                    border: '1px solid #32333a',
                    transition: 'all 0.18s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = file.color}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = '#32333a'}
                >
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${file.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <file.icon style={{ width: '24px', height: '24px', color: file.color }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h5 style={{ color: '#f0efed', fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>{file.name}</h5>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#9a9894' }}>
                      <span>{file.size}</span>
                      <span>•</span>
                      <span>{file.date}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button style={{ padding: '8px', background: 'transparent', border: '1px solid #32333a', borderRadius: '8px', color: '#9a9894', cursor: 'pointer' }} title="Télécharger">
                      <Download style={{ width: '16px', height: '16px' }} />
                    </button>
                    <button style={{ padding: '8px', background: 'transparent', border: '1px solid #32333a', borderRadius: '8px', color: '#9a9894', cursor: 'pointer' }} title="Partager">
                      <Share2 style={{ width: '16px', height: '16px' }} />
                    </button>
                    <button style={{ padding: '8px', background: 'transparent', border: '1px solid #32333a', borderRadius: '8px', color: '#9a9894', cursor: 'pointer' }} title="Favoris">
                      <Star style={{ width: '16px', height: '16px' }} />
                    </button>
                    <button style={{ padding: '8px', background: 'transparent', border: '1px solid #32333a', borderRadius: '8px', color: '#9a9894', cursor: 'pointer' }} title="Supprimer">
                      <Trash2 style={{ width: '16px', height: '16px' }} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default FilesPanel
