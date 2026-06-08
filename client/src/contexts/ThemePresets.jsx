import { create } from 'zustand'

// Theme presets with different color schemes and styles
export const themePresets = {
  default: {
    name: 'Default',
    colors: {
      primary: '#f97316',
      primaryDark: '#ea580c',
      primaryLight: '#fb923c',
      secondary: '#3b82f6',
      accent: '#8b5cf6',
      success: '#22c55e',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#06b6d4',
      background: '#111827',
      surface: '#1f2937',
      text: '#f0efed',
      textSecondary: '#9a9894',
      border: '#374151'
    },
    styles: {
      glassmorphism: true,
      glow: false,
      neon: false,
      cyber: false
    }
  },
  cyberpunk: {
    name: 'Cyberpunk',
    colors: {
      primary: '#00ff88',
      primaryDark: '#00cc6a',
      primaryLight: '#33ffaa',
      secondary: '#ff00ff',
      accent: '#00ffff',
      success: '#00ff88',
      warning: '#ffaa00',
      error: '#ff4444',
      info: '#00d4ff',
      background: '#0a0a0f',
      surface: '#1a1a2e',
      text: '#ffffff',
      textSecondary: '#a0a0a0',
      border: '#2a2a4a'
    },
    styles: {
      glassmorphism: true,
      glow: true,
      neon: true,
      cyber: true
    }
  },
  corporate: {
    name: 'Corporate',
    colors: {
      primary: '#2563eb',
      primaryDark: '#1d4ed8',
      primaryLight: '#3b82f6',
      secondary: '#64748b',
      accent: '#0ea5e9',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#06b6d4',
      background: '#ffffff',
      surface: '#f8fafc',
      text: '#1e293b',
      textSecondary: '#64748b',
      border: '#e2e8f0'
    },
    styles: {
      glassmorphism: false,
      glow: false,
      neon: false,
      cyber: false
    }
  },
  minimalist: {
    name: 'Minimalist',
    colors: {
      primary: '#000000',
      primaryDark: '#000000',
      primaryLight: '#333333',
      secondary: '#666666',
      accent: '#999999',
      success: '#4ade80',
      warning: '#fbbf24',
      error: '#f87171',
      info: '#60a5fa',
      background: '#fafafa',
      surface: '#ffffff',
      text: '#000000',
      textSecondary: '#666666',
      border: '#e5e5e5'
    },
    styles: {
      glassmorphism: false,
      glow: false,
      neon: false,
      cyber: false
    }
  },
  neon: {
    name: 'Neon',
    colors: {
      primary: '#ff00ff',
      primaryDark: '#cc00cc',
      primaryLight: '#ff33ff',
      secondary: '#00ffff',
      accent: '#ff0080',
      success: '#00ff00',
      warning: '#ffff00',
      error: '#ff0000',
      info: '#0080ff',
      background: '#0d0d0d',
      surface: '#1a1a1a',
      text: '#ffffff',
      textSecondary: '#808080',
      border: '#333333'
    },
    styles: {
      glassmorphism: true,
      glow: true,
      neon: true,
      cyber: false
    }
  }
}

// Theme preset store
const useThemePresetStore = create((set) => ({
  currentPreset: 'default',
  setPreset: (preset) => set({ currentPreset: preset }),
  getPreset: (preset) => themePresets[preset] || themePresets.default,
  getAllPresets: () => Object.keys(themePresets)
}))

export default useThemePresetStore
