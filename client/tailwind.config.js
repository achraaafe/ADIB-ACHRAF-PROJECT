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
        primary: {
          DEFAULT: '#ff6b35',
          50: '#fff5ed',
          100: '#ffe8d6',
          200: '#ffd0ad',
          300: '#ffb784',
          400: '#ff9e5b',
          500: '#ff6b35',
          600: '#e85a2a',
          700: '#c24a20',
          800: '#9c3a16',
          900: '#762a0c',
          950: '#501a02',
        },
        secondary: {
          DEFAULT: '#f7c548',
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#f7c548',
          600: '#eab308',
          700: '#ca8a04',
          800: '#a16207',
          900: '#713f12',
          950: '#422006',
        },
        accent: {
          DEFAULT: '#00d9ff',
          50: '#f0fdff',
          100: '#e0fbff',
          200: '#baf7ff',
          300: '#85f3ff',
          400: '#4fefff',
          500: '#00d9ff',
          600: '#00b8e6',
          700: '#0096cc',
          800: '#0075b3',
          900: '#005399',
          950: '#00326f',
        },
        success: {
          DEFAULT: '#00ff88',
          50: '#f0fff5',
          100: '#e0ffe8',
          200: '#baffd1',
          300: '#85ffb9',
          400: '#4fffa1',
          500: '#00ff88',
          600: '#00e677',
          700: '#00cc66',
          800: '#00b355',
          900: '#009944',
          950: '#006633',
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
          DEFAULT: '#ff3366',
          50: '#fff0f5',
          100: '#ffe0eb',
          200: '#ffc0d6',
          300: '#ffa0c1',
          400: '#ff80ac',
          500: '#ff3366',
          600: '#e62e5c',
          700: '#cc2952',
          800: '#b32448',
          900: '#991f3e',
          950: '#661a33',
        },
        glass: 'rgba(255, 255, 255, 0.03)',
      },
      backdropBlur: {
        xs: '2px',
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
