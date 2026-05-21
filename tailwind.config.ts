import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Tajawal', 'Segoe UI', 'Tahoma', 'sans-serif'],
      },
      colors: {
        bg:       '#060b18',
        card:     '#0c1529',
        surface:  '#091020',
        border:   '#152040',
        accent: {
          DEFAULT: '#0ea5e9',
          dark:    '#0284c7',
        },
        success:  '#10b981',
        warn:     '#f59e0b',
        danger:   '#ef4444',
        text: {
          DEFAULT: '#f1f5f9',
          dim:     '#94a3b8',
          muted:   '#4a5e7a',
        },
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
        '4xl': '1.5rem',
      },
      backgroundImage: {
        'accent-gradient': 'linear-gradient(135deg, #0ea5e9, #0284c7)',
        'success-gradient': 'linear-gradient(135deg, #10b981, #059669)',
        'danger-gradient':  'linear-gradient(135deg, #ef4444, #dc2626)',
      },
      animation: {
        'fade-up':   'fadeUp 0.3s ease both',
        'fade-in':   'fadeIn 0.2s ease both',
        'slide-down': 'slideDown 0.3s ease both',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
        slideDown: {
          from: { opacity: '0', transform: 'translateY(-10px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
