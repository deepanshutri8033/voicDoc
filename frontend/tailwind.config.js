/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#edfcf5',
          100: '#d3f8e6',
          200: '#aaf0d1',
          300: '#73e2b7',
          400: '#3acd97',
          500: '#16b57e',
          600: '#0D6B4B',
          700: '#0a5a3f',
          800: '#0b4733',
          900: '#0a3b2b',
          950: '#042118',
        },
        accent: {
          50: '#fffbeb',
          100: '#fff3c6',
          200: '#ffe588',
          300: '#ffd24a',
          400: '#ffbf20',
          500: '#f59e07',
          600: '#d97802',
          700: '#b45306',
          800: '#92400b',
          900: '#78340c',
        },
        danger: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
        },
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover': '0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -2px rgba(0,0,0,0.04)',
        'bottom-nav': '0 -4px 20px rgba(0,0,0,0.06)',
      },
    },
  },
  plugins: [],
};
