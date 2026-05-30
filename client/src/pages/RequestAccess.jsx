import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '../store/auth.store'
import { useCreateRequest } from '../hooks/useRequests'
import { useNotification } from '../hooks/useNotification'

function RequestAccess() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const location = useLocation()
  const blockedUrl = location.state?.blockedUrl || ''
  const { showNotification } = useNotification()
  const createRequest = useCreateRequest()

  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: user?.email || '',
    role: '',
    site: blockedUrl.replace(/^https?:\/\//, '') || '',
    raison: '',
    motif: ''
  })

  const [progress, setProgress] = useState(33)
  const [charCount, setCharCount] = useState(0)
  const [selectedPill, setSelectedPill] = useState(null)
  const [showToast, setShowToast] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const pills = [
    'Recherche académique',
    'Ressource pédagogique',
    'Projet de groupe',
    'Développement',
    'Autre'
  ]

  useEffect(() => {
    // Fetch IP for node display
    fetch('https://api.ipify.org?format=json')
      .then(r => r.json())
      .then(d => {
        const nodeEl = document.getElementById('node-ip')
        if (nodeEl) nodeEl.textContent = 'Node : ' + d.ip
      })
      .catch(() => {
        const nodeEl = document.getElementById('node-ip')
        if (nodeEl) nodeEl.textContent = 'Node : localhost'
      })
  }, [])

  const handlePillClick = (pill) => {
    setSelectedPill(pill)
    setFormData(prev => ({
      ...prev,
      raison: pill + ' — ' + prev.raison
    }))
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))

    if (name === 'raison') {
      const count = value.length
      setCharCount(count)
      const pct = Math.min(33 + (count / 300) * 34, 67)
      setProgress(pct)
    }
  }

  const handleFocus = () => {
    if (progress < 50) setProgress(50)
  }

  const handleSaveDraft = () => {
    localStorage.setItem('requestDraft', JSON.stringify(formData))
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3200)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setProgress(85)

    try {
      await createRequest.mutateAsync({
        website_url: formData.site.startsWith('http') ? formData.site : `https://${formData.site}`,
        reason: formData.raison,
        duration: 20
      })
      showNotification('success', 'Demande envoyée avec succès!')
      navigate('/dashboard')
    } catch (error) {
      showNotification('error', 'Erreur lors de l\'envoi de la demande')
      setProgress(50)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#0e0f11', color: '#f0efed', fontFamily: '"Outfit", sans-serif' }}>
      {/* Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            style={{
              position: 'fixed',
              bottom: '32px',
              right: '32px',
              zIndex: 9999,
              background: '#1d1e22',
              border: '1px solid #32333a',
              borderRadius: '13px',
              padding: '15px 22px',
              display: 'flex',
              alignItems: 'center',
              gap: '13px',
              fontSize: '14px',
              color: '#f0efed',
              fontWeight: 500,
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
            }}
          >
            <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 9px #4ade80' }} />
            <div>
              <div>Brouillon sauvegardé</div>
              <div style={{ fontSize: '12.5px', color: '#9a9894', fontWeight: 400, marginTop: '1px' }}>Données conservées localement.</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav */}
      <nav style={{
        height: '62px',
        background: 'rgba(22,23,26,0.92)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid #282930',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 52px',
        position: 'sticky',
        top: 0,
        zIndex: 200
      }}>
        <a href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '11px', textDecoration: 'none' }}>
          <div style={{
            width: '36px',
            height: '36px',
            background: '#f97316',
            borderRadius: '9px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(249,115,22,0.35)'
          }}>
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '17px', height: '17px', stroke: '#fff' }}>
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
          <span style={{ fontSize: '18px', fontWeight: 800, color: '#f0efed', letterSpacing: '-0.5px' }}>
            Edu<span style={{ color: '#f97316', fontWeight: 800 }}>Net</span>
          </span>
        </a>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            fontSize: '12px',
            fontWeight: 500,
            color: '#4ade80',
            background: 'rgba(74,222,128,0.07)',
            border: '1px solid rgba(74,222,128,0.16)',
            borderRadius: '100px',
            padding: '5px 14px'
          }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4ade80', animation: 'blink 2s ease infinite' }} />
            Connexion sécurisée
          </div>
          <div style={{
            fontSize: '11px',
            fontWeight: 500,
            color: '#55534f',
            background: '#1d1e22',
            border: '1px solid #32333a',
            borderRadius: '6px',
            padding: '4px 10px',
            letterSpacing: '0.05em'
          }}>
            v2.0
          </div>
        </div>
      </nav>

      {/* Progress Bar */}
      <div style={{ height: '3px', background: '#282930' }}>
        <motion.div
          style={{
            height: '100%',
            background: 'linear-gradient(90deg, #f97316, #fb923c)',
            borderRadius: '0 2px 2px 0',
            boxShadow: '0 0 10px rgba(249,115,22,0.5)'
          }}
          initial={{ width: '33%' }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      {/* Hero */}
      <div style={{
        background: '#16171a',
        borderBottom: '1px solid #282930',
        padding: '56px 52px 50px',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: '32px'
      }}>
        <div style={{ maxWidth: '640px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            color: '#f97316',
            background: 'rgba(249,115,22,0.10)',
            border: '1px solid rgba(249,115,22,0.22)',
            borderRadius: '100px',
            padding: '5px 14px',
            marginBottom: '20px'
          }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Protocole EduNet OS v2.0
          </div>
          <h1 style={{
            fontSize: 'clamp(30px, 3.8vw, 44px)',
            fontWeight: 800,
            color: '#f0efed',
            letterSpacing: '-1.2px',
            lineHeight: 1.12,
            marginBottom: '14px'
          }}>
            Demande d'accès<br />
            <span style={{ color: '#f97316' }}>réseau sécurisé</span>
          </h1>
          <p style={{ fontSize: '15.5px', color: '#9a9894', fontWeight: 400, lineHeight: 1.65, maxWidth: '520px' }}>
            Soumettez votre requête d'accès au noyau EduNet. Chaque demande est analysée et traitée sous 24 heures ouvrables.
          </p>
        </div>
        <div style={{ display: 'flex', flexShrink: 0 }}>
          {[
            { num: 1, label: 'Formulaire', active: true },
            { num: 2, label: 'Analyse', active: false },
            { num: 3, label: 'Réponse', active: false }
          ].map((step, i) => (
            <div
              key={step.num}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                padding: '11px 20px',
                background: step.active ? 'rgba(249,115,22,0.10)' : '#1d1e22',
                border: step.active ? '1px solid rgba(249,115,22,0.3)' : '1px solid #32333a',
                fontSize: '12.5px',
                fontWeight: 500,
                color: step.active ? '#f97316' : '#9a9894',
                borderRadius: i === 0 ? '10px 0 0 10px' : i === 2 ? '0 10px 10px 0' : '0'
              }}
            >
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: step.active ? '#f97316' : '#2b2c32',
                border: step.active ? '1px solid #f97316' : '1px solid #32333a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                fontWeight: 700,
                color: step.active ? '#fff' : '#55534f'
              }}>
                {step.num}
              </div>
              {step.label}
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '48px 52px 80px' }}>
        <div style={{ width: '100%', maxWidth: '1100px', display: 'grid', gridTemplateColumns: '1fr 360px', gap: '32px', alignItems: 'start' }}>
          {/* Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{
              background: '#16171a',
              border: '1px solid #282930',
              borderRadius: '18px',
              overflow: 'hidden'
            }}
          >
            <div style={{
              padding: '30px 40px 26px',
              borderBottom: '1px solid #282930',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'radial-gradient(ellipse at top right, rgba(249,115,22,0.22), transparent 65%)',
                pointerEvents: 'none'
              }} />
              <div style={{
                width: '48px',
                height: '48px',
                background: 'rgba(249,115,22,0.10)',
                border: '1px solid rgba(249,115,22,0.25)',
                borderRadius: '13px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '22px', height: '22px', stroke: '#f97316' }}>
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>
              <div>
                <div style={{ fontSize: '10.5px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#f97316', marginBottom: '4px' }}>
                  Demande d'accès réseau
                </div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#f0efed', letterSpacing: '-0.4px' }}>
                  Remplissez les informations requises
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '36px 40px 40px' }}>
              {/* Section 01 - Identité */}
              <div style={{ marginBottom: '32px' }}>
                <div style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: '#55534f',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '20px'
                }}>
                  01 — Identité
                  <div style={{ flex: 1, height: '1px', background: '#282930' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: 500, color: '#f0efed', marginBottom: '8px' }}>
                      Nom <span style={{ color: '#f97316', fontSize: '15px', marginLeft: '2px' }}>*</span>
                    </label>
                    <input
                      type="text"
                      name="nom"
                      value={formData.nom}
                      onChange={handleInputChange}
                      onFocus={handleFocus}
                      placeholder="Benali"
                      required
                      style={{
                        width: '100%',
                        padding: '13px 16px',
                        fontFamily: "'Outfit', sans-serif",
                        fontSize: '14.5px',
                        fontWeight: 400,
                        color: '#f0efed',
                        background: '#1d1e22',
                        border: '1px solid #32333a',
                        borderRadius: '11px',
                        outline: 'none',
                        transition: 'border-color 0.2s, box-shadow 0.2s, background 0.2s',
                        lineHeight: 1.5
                      }}
                    />
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: 500, color: '#f0efed', marginBottom: '8px' }}>
                      Prénom <span style={{ color: '#f97316', fontSize: '15px', marginLeft: '2px' }}>*</span>
                    </label>
                    <input
                      type="text"
                      name="prenom"
                      value={formData.prenom}
                      onChange={handleInputChange}
                      onFocus={handleFocus}
                      placeholder="Ahmed"
                      required
                      style={{
                        width: '100%',
                        padding: '13px 16px',
                        fontFamily: "'Outfit', sans-serif",
                        fontSize: '14.5px',
                        fontWeight: 400,
                        color: '#f0efed',
                        background: '#1d1e22',
                        border: '1px solid #32333a',
                        borderRadius: '11px',
                        outline: 'none',
                        transition: 'border-color 0.2s, box-shadow 0.2s, background 0.2s',
                        lineHeight: 1.5
                      }}
                    />
                  </div>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: 500, color: '#f0efed', marginBottom: '8px' }}>
                    Email professionnel <span style={{ color: '#f97316', fontSize: '15px', marginLeft: '2px' }}>*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    onFocus={handleFocus}
                    placeholder="ahmed.benali@edunet.ma"
                    required
                    style={{
                      width: '100%',
                      padding: '13px 16px',
                      fontFamily: "'Outfit', sans-serif",
                      fontSize: '14.5px',
                      fontWeight: 400,
                      color: '#f0efed',
                      background: '#1d1e22',
                      border: '1px solid #32333a',
                      borderRadius: '11px',
                      outline: 'none',
                      transition: 'border-color 0.2s, box-shadow 0.2s, background 0.2s',
                      lineHeight: 1.5
                    }}
                  />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: 500, color: '#f0efed', marginBottom: '8px' }}>
                    Rôle / Fonction <em style={{ fontStyle: 'normal', fontSize: '12px', fontWeight: 400, color: '#9a9894' }}>(optionnel)</em>
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    onFocus={handleFocus}
                    style={{
                      width: '100%',
                      padding: '13px 16px',
                      fontFamily: "'Outfit', sans-serif",
                      fontSize: '14.5px',
                      fontWeight: 400,
                      color: '#f0efed',
                      background: '#1d1e22',
                      border: '1px solid #32333a',
                      borderRadius: '11px',
                      outline: 'none',
                      appearance: 'none',
                      cursor: 'pointer',
                      backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2355534f' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'right 15px center',
                      paddingRight: '40px',
                      transition: 'border-color 0.2s, box-shadow 0.2s, background 0.2s'
                    }}
                  >
                    <option value="" disabled style={{ color: '#55534f' }}>Sélectionnez votre rôle…</option>
                    <option value="student">Étudiant</option>
                    <option value="teacher">Enseignant</option>
                    <option value="admin">Administrateur</option>
                    <option value="researcher">Chercheur</option>
                    <option value="other">Autre</option>
                  </select>
                </div>
              </div>

              {/* Section 02 - Destination */}
              <div style={{ marginBottom: '32px' }}>
                <div style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: '#55534f',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '20px'
                }}>
                  02 — Destination
                  <div style={{ flex: 1, height: '1px', background: '#282930' }} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: 500, color: '#f0efed', marginBottom: '8px' }}>
                    Adresse du site cible <span style={{ color: '#f97316', fontSize: '15px', marginLeft: '2px' }}>*</span>
                  </label>
                  <div style={{
                    display: 'flex',
                    background: '#1d1e22',
                    border: '1px solid #32333a',
                    borderRadius: '11px',
                    overflow: 'hidden',
                    transition: 'border-color 0.2s, box-shadow 0.2s'
                  }}>
                    <span style={{
                      padding: '13px 15px',
                      fontSize: '13.5px',
                      fontWeight: 500,
                      color: '#9a9894',
                      background: '#24252a',
                      borderRight: '1px solid #282930',
                      whiteSpace: 'nowrap',
                      userSelect: 'none'
                    }}>
                      https://
                    </span>
                    <input
                      type="text"
                      name="site"
                      value={formData.site}
                      onChange={handleInputChange}
                      onFocus={handleFocus}
                      placeholder="exemple.com"
                      required
                      style={{
                        flex: 1,
                        padding: '13px 16px',
                        fontFamily: "'Outfit', sans-serif",
                        fontSize: '14.5px',
                        fontWeight: 400,
                        color: '#f0efed',
                        background: 'transparent',
                        border: 'none',
                        borderRadius: 0,
                        outline: 'none',
                        lineHeight: 1.5
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#9a9894', marginTop: '6px', lineHeight: 1.5 }}>
                    Entrez uniquement le domaine, sans le préfixe https://
                  </div>
                </div>
              </div>

              {/* Section 03 - Justification */}
              <div style={{ marginBottom: '32px' }}>
                <div style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: '#55534f',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '20px'
                }}>
                  03 — Justification
                  <div style={{ flex: 1, height: '1px', background: '#282930' }} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '13.5px', fontWeight: 500, color: '#f0efed', marginBottom: '8px', display: 'block' }}>
                    Motif <em style={{ fontStyle: 'normal', fontSize: '12px', fontWeight: 400, color: '#9a9894' }}>(sélection rapide)</em>
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                    {pills.map((pill) => (
                      <button
                        key={pill}
                        type="button"
                        onClick={() => handlePillClick(pill)}
                        style={{
                          padding: '6px 15px',
                          fontSize: '13px',
                          fontWeight: 500,
                          border: selectedPill === pill ? '1px solid #f97316' : '1px solid #32333a',
                          borderRadius: '100px',
                          cursor: 'pointer',
                          color: selectedPill === pill ? '#f97316' : '#9a9894',
                          background: selectedPill === pill ? 'rgba(249,115,22,0.10)' : '#1d1e22',
                          transition: 'all 0.18s',
                          fontFamily: "'Outfit', sans-serif",
                          userSelect: 'none'
                        }}
                      >
                        {pill}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: 500, color: '#f0efed', marginBottom: '8px' }}>
                    Description détaillée <span style={{ color: '#f97316', fontSize: '15px', marginLeft: '2px' }}>*</span>
                    <em style={{ fontStyle: 'normal', fontSize: '12px', fontWeight: 400, color: '#9a9894' }}>{charCount} / 300</em>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <textarea
                      name="raison"
                      value={formData.raison}
                      onChange={handleInputChange}
                      onFocus={handleFocus}
                      placeholder="Décrivez brièvement l'objectif et le contexte de votre demande d'accès…"
                      required
                      maxLength={300}
                      style={{
                        width: '100%',
                        padding: '13px 16px',
                        fontFamily: "'Outfit', sans-serif",
                        fontSize: '14.5px',
                        fontWeight: 400,
                        color: '#f0efed',
                        background: '#1d1e22',
                        border: '1px solid #32333a',
                        borderRadius: '11px',
                        outline: 'none',
                        transition: 'border-color 0.2s, box-shadow 0.2s, background 0.2s',
                        lineHeight: 1.5,
                        resize: 'vertical',
                        minHeight: '130px'
                      }}
                    />
                    <div style={{
                      position: 'absolute',
                      bottom: '11px',
                      right: '13px',
                      fontSize: '11.5px',
                      color: charCount > 260 ? '#f97316' : '#9a9894',
                      pointerEvents: 'none',
                      transition: 'color 0.2s'
                    }}>
                      {charCount} / 300
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ height: '1px', background: '#282930', margin: '30px 0' }} />

              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    flex: 1,
                    padding: '15px 24px',
                    background: isSubmitting ? '#ea6c0a' : '#f97316',
                    color: '#fff',
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: '15.5px',
                    fontWeight: 700,
                    border: 'none',
                    borderRadius: '11px',
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    transition: 'background 0.2s, transform 0.15s, box-shadow 0.2s',
                    boxShadow: '0 3px 18px rgba(249,115,22,0.32)',
                    letterSpacing: '-0.1px',
                    opacity: isSubmitting ? 0.7 : 1
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={{ width: '17px', height: '17px' }}>
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                  {isSubmitting ? 'Envoi en cours…' : 'Envoyer la demande'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  style={{
                    padding: '15px 20px',
                    background: '#1d1e22',
                    color: '#9a9894',
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: '14px',
                    fontWeight: 500,
                    border: '1px solid #32333a',
                    borderRadius: '11px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'all 0.18s'
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '16px', height: '16px' }}>
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                    <polyline points="17 21 17 13 7 13 7 21" />
                    <polyline points="7 3 7 8 15 8" />
                  </svg>
                  Sauvegarder
                </button>
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '9px',
                marginTop: '15px',
                fontSize: '12.5px',
                color: '#9a9894',
                lineHeight: 1.6
              }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '14px', height: '14px', flexShrink: 0, marginTop: '2px', opacity: 0.6 }}>
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                Données chiffrées de bout en bout — utilisées exclusivement à des fins d'administration réseau EduNet.
              </div>
            </form>
          </motion.div>

          {/* Right Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', position: 'sticky', top: '86px' }}>
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
              style={{
                background: '#16171a',
                border: '1px solid #282930',
                borderRadius: '18px',
                overflow: 'hidden'
              }}
            >
              <div style={{
                padding: '16px 22px',
                borderBottom: '1px solid #282930',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                color: '#55534f',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '14px', height: '14px', stroke: '#55534f' }}>
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                Processus de traitement
              </div>
              <div style={{ padding: '22px', display: 'flex', flexDirection: 'column' }}>
                {[
                  { num: 1, title: 'Soumettez la demande', desc: 'Renseignez vos informations et la ressource cible.', active: true },
                  { num: 2, title: 'Analyse automatique', desc: 'Le noyau vérifie la compatibilité et la sécurité.', active: false },
                  { num: 3, title: 'Réponse sous 24h', desc: 'Notification d\'approbation ou de refus par email.', active: false }
                ].map((step, i) => (
                  <div key={step.num} style={{ display: 'flex', gap: '14px', position: 'relative', paddingBottom: i < 2 ? '22px' : '0' }}>
                    {i < 2 && (
                      <div style={{
                        position: 'absolute',
                        left: '13px',
                        top: '32px',
                        bottom: 0,
                        width: '1px',
                        background: '#282930'
                      }} />
                    )}
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: step.active ? '#f97316' : '#1d1e22',
                      border: step.active ? '1px solid #f97316' : '1px solid #32333a',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: step.active ? '#fff' : '#55534f',
                      flexShrink: 0,
                      zIndex: 1,
                      boxShadow: step.active ? '0 2px 10px rgba(249,115,22,0.4)' : 'none'
                    }}>
                      {step.num}
                    </div>
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: 600, color: step.active ? '#f97316' : '#f0efed', marginTop: '4px', marginBottom: '3px' }}>
                        {step.title}
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#9a9894', lineHeight: 1.55 }}>
                        {step.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: '#282930' }}>
                <div style={{ padding: '18px 20px', background: '#16171a' }}>
                  <div style={{ fontSize: '26px', fontWeight: 800, color: '#f0efed', letterSpacing: '-0.8px', lineHeight: 1, marginBottom: '5px' }}>
                    <span style={{ color: '#f97316' }}>98</span>%
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#9a9894', fontWeight: 500 }}>
                    Taux d'approbation
                  </div>
                </div>
                <div style={{ padding: '18px 20px', background: '#16171a' }}>
                  <div style={{ fontSize: '26px', fontWeight: 800, color: '#f0efed', letterSpacing: '-0.8px', lineHeight: 1, marginBottom: '5px' }}>
                    <span style={{ color: '#f97316' }}>&lt;</span>24h
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#9a9894', fontWeight: 500 }}>
                    Délai de réponse
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
              style={{
                background: 'rgba(249,115,22,0.10)',
                border: '1px solid rgba(249,115,22,0.2)',
                borderRadius: '18px',
                padding: '20px 22px',
                display: 'flex',
                gap: '13px'
              }}
            >
              <div style={{ fontSize: '18px', flexShrink: 0, marginTop: '1px' }}>💡</div>
              <div style={{ fontSize: '13px', color: '#9a9894', lineHeight: 1.65 }}>
                <strong style={{ color: '#f97316', fontWeight: 600, display: 'block', marginBottom: '4px', fontSize: '13.5px' }}>
                  Conseil
                </strong>
                Soyez précis dans votre justification — les demandes bien détaillées sont traitées 3× plus rapidement.
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              style={{
                background: '#16171a',
                border: '1px solid #282930',
                borderRadius: '18px',
                padding: '20px 22px',
                display: 'flex',
                gap: '14px',
                alignItems: 'center'
              }}
            >
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                flexShrink: 0,
                background: '#24252a',
                border: '1px solid #32333a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px'
              }}>
                🛠️
              </div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#f0efed', marginBottom: '2px' }}>
                  Support technique
                </div>
                <div style={{ fontSize: '12px', color: '#9a9894', marginBottom: '7px' }}>
                  Disponible lun – ven, 8h – 18h
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: '#f97316',
                    background: 'rgba(249,115,22,0.10)',
                    border: '1px solid rgba(249,115,22,0.2)',
                    borderRadius: '6px',
                    padding: '4px 11px',
                    textDecoration: 'none',
                    fontFamily: "'Outfit', sans-serif",
                    transition: 'all 0.18s',
                    cursor: 'pointer'
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '12px', height: '12px' }}>
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  Contacter le support
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        background: '#16171a',
        borderTop: '1px solid #282930',
        padding: '26px 52px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '12.5px',
        color: '#9a9894'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '24px',
            height: '24px',
            background: '#f97316',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '12px', height: '12px', stroke: '#fff' }}>
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
          © 2025 EduNet — Tous droits réservés
        </div>
        <div style={{ display: 'flex', gap: '22px' }}>
          <a href="#" style={{ color: '#9a9894', textDecoration: 'none', transition: 'color 0.15s' }}>Aide</a>
          <a href="#" style={{ color: '#9a9894', textDecoration: 'none', transition: 'color 0.15s' }}>Confidentialité</a>
          <a href="#" style={{ color: '#9a9894', textDecoration: 'none', transition: 'color 0.15s' }}>Contact</a>
        </div>
        <div id="node-ip" style={{ color: '#9a9894' }}>Node : chargement…</div>
      </footer>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1 }
          50% { opacity: 0.3 }
        }
        input:focus, textarea:focus, select:focus {
          border-color: #f97316 !important;
          background: #24252a !important;
          box-shadow: 0 0 0 3px rgba(249,115,22,0.10) !important;
        }
        input::placeholder, textarea::placeholder {
          color: #55534f;
        }
        button:hover {
          transform: translateY(-2px);
        }
        button:active {
          transform: translateY(0);
        }
      `}</style>
    </div>
  )
}

export default RequestAccess
