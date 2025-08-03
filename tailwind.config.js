/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Kenny Nwokoye Brand Colors
        primary: {
          DEFAULT: '#182228', // Dark Jungle Green
          50: '#f7f8f8',
          100: '#edeef0',
          200: '#d6d9dc',
          300: '#b2b7bc',
          400: '#87909a',
          500: '#6b7682',
          600: '#5a626e',
          700: '#4a525c',
          800: '#41474f',
          900: '#393e44',
          950: '#182228', // Primary brand color
        },
        secondary: {
          DEFAULT: '#AA7B58', // Café Au Lait
          50: '#faf8f6',
          100: '#f4efea',
          200: '#e8dcd2',
          300: '#d9c4b2',
          400: '#c7a48e',
          500: '#b8926f',
          600: '#AA7B58', // Secondary brand color
          700: '#8f6a4c',
          800: '#775841',
          900: '#614937',
          950: '#33251c',
        },
        accent: {
          DEFAULT: '#E8E9ED', // Bright Gray
          50: '#ffffff',
          100: '#f9f9fb',
          200: '#f3f4f6',
          300: '#E8E9ED', // Accent brand color
          400: '#d1d5db',
          500: '#9ca3af',
          600: '#6b7280',
          700: '#4b5563',
          800: '#374151',
          900: '#1f2937',
          950: '#111827',
        },
      },
      fontFamily: {
        'playfair': ['Playfair Display', 'serif'],
        'montserrat': ['Montserrat', 'sans-serif'],
        'helvetica': ['Helvetica Neue', 'Arial', 'sans-serif'],
        'recoleta': ['Recoleta', 'serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}