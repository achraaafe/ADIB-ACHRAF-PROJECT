/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        darker: '#050510',
        dark: '#0a0a1a',
        // Enhanced primary palette with neon green
        primary: {
          DEFAULT: '#00ff88',
          50: '#f0fff5',
          100: '#e0ffe8',
          200: '#baffd1',
          300: '#85ffb9',
          400: '#4fffa1',
          500: '#00ff88',
          600: '#00cc6a',
          700: '#009944',
          800: '#006633',
          900: '#003322',
          950: '#001a11',
        },
        // Enhanced accent palette with magenta
        accent: {
          DEFAULT: '#ff00ff',
          50: '#fff0ff',
          100: '#ffe0ff',
          200: '#ffb3ff',
          300: '#ff80ff',
          400: '#ff4dff',
          500: '#ff00ff',
          600: '#cc00cc',
          700: '#990099',
          800: '#660066',
          900: '#330033',
          950: '#1a001a',
        },
        secondary: {
          DEFAULT: '#00d4ff',
          50: '#f0fdff',
          100: '#e0fbff',
          200: '#baf7ff',
          300: '#85f3ff',
          400: '#4fefff',
          500: '#00d4ff',
          600: '#00a8cc',
          700: '#007c99',
          800: '#005066',
          900: '#002433',
          950: '#00121a',
        },
        success: {
          DEFAULT: '#00ff88',
          50: '#f0fff5',
          100: '#e0ffe8',
          200: '#baffd1',
          300: '#85ffb9',
          400: '#4fffa1',
          500: '#00ff88',
          600: '#00cc6a',
          700: '#009944',
          800: '#006633',
          900: '#003322',
          950: '#001a11',
        },
        warning: {
          DEFAULT: '#ffaa00',
          50: '#fffaf0',
          100: '#fff5e0',
          200: '#ffebc0',
          300: '#ffe1a0',
          400: '#ffd780',
          500: '#ffaa00',
          600: '#e69900',
          700: '#cc8800',
          800: '#b37700',
          900: '#996600',
          950: '#664400',
        },
        danger: {
          DEFAULT: '#ff4444',
          50: '#fff0f0',
          100: '#ffe0e0',
          200: '#ffc0c0',
          300: '#ffa0a0',
          400: '#ff8080',
          500: '#ff4444',
          600: '#cc3333',
          700: '#992222',
          800: '#661111',
          900: '#330000',
          950: '#1a0000',
        },
        info: {
          DEFAULT: '#00d4ff',
          50: '#f0fdff',
          100: '#e0fbff',
          200: '#baf7ff',
          300: '#85f3ff',
          400: '#4fefff',
          500: '#00d4ff',
          600: '#00a8cc',
          700: '#007c99',
          800: '#005066',
          900: '#002433',
          950: '#00121a',
        },
        glass: 'rgba(255, 255, 255, 0.03)',
      },
      backdropBlur: {
        xs: '2px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
        '7xl': ['4.5rem', { lineHeight: '1' }],
        '8xl': ['6rem', { lineHeight: '1' }],
        '9xl': ['8rem', { lineHeight: '1' }],
      },
      animation: {
        'gradient-x': 'gradient-x 15s ease infinite',
        'gradient-y': 'gradient-y 15s ease infinite',
        'gradient-xy': 'gradient-xy 15s ease infinite',
        'float': 'float 6s ease-in-out infinite',
        'float-delayed': 'float 6s ease-in-out 3s infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 3s linear infinite',
        'bounce-slow': 'bounce 3s infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slide-up 0.5s ease-out',
        'slide-down': 'slide-down 0.5s ease-out',
        'slide-left': 'slide-left 0.5s ease-out',
        'slide-right': 'slide-right 0.5s ease-out',
        'scale-in': 'scale-in 0.3s ease-out',
        'scale-out': 'scale-out 0.3s ease-out',
        'fade-in': 'fade-in 0.5s ease-out',
        'fade-out': 'fade-out 0.5s ease-out',
        'rotate-in': 'rotate-in 0.5s ease-out',
      },
      keyframes: {
        'gradient-x': {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center'
          },
        },
        'gradient-y': {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'center top'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'center bottom'
          },
        },
        'gradient-xy': {
          '0%, 100%': {
            'background-size': '400% 400%',
            'background-position': 'left center'
          },
          '50%': {
            'background-size': '400% 400%',
            'background-position': 'right center'
          },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'shimmer': {
          'from': { backgroundPosition: '0 0' },
          'to': { backgroundPosition: '-200% 0' },
        },
        'glow': {
          'from': { boxShadow: '0 0 5px rgba(99, 102, 241, 0.5)' },
          'to': { boxShadow: '0 0 20px rgba(99, 102, 241, 0.8), 0 0 10px rgba(139, 92, 246, 0.6)' },
        },
        'slide-up': {
          'from': { transform: 'translateY(20px)', opacity: 0 },
          'to': { transform: 'translateY(0)', opacity: 1 },
        },
        'slide-down': {
          'from': { transform: 'translateY(-20px)', opacity: 0 },
          'to': { transform: 'translateY(0)', opacity: 1 },
        },
        'slide-left': {
          'from': { transform: 'translateX(20px)', opacity: 0 },
          'to': { transform: 'translateX(0)', opacity: 1 },
        },
        'slide-right': {
          'from': { transform: 'translateX(-20px)', opacity: 0 },
          'to': { transform: 'translateX(0)', opacity: 1 },
        },
        'scale-in': {
          'from': { transform: 'scale(0.9)', opacity: 0 },
          'to': { transform: 'scale(1)', opacity: 1 },
        },
        'scale-out': {
          'from': { transform: 'scale(1)', opacity: 1 },
          'to': { transform: 'scale(0.9)', opacity: 0 },
        },
        'fade-in': {
          'from': { opacity: 0 },
          'to': { opacity: 1 },
        },
        'fade-out': {
          'from': { opacity: 1 },
          'to': { opacity: 0 },
        },
        'rotate-in': {
          'from': { transform: 'rotate(-10deg)', opacity: 0 },
          'to': { transform: 'rotate(0)', opacity: 1 },
        },
      },
    },
  },
  plugins: [],
}
