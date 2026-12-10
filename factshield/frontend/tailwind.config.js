/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        navy: {
          700: '#16223B',
          800: '#0F172A',
          900: '#0A1122',
          950: '#060B17',
        },
        brand: {
          blue: '#2563EB',
          royal: '#1D4ED8',
          sky: '#38BDF8',
          purple: '#6366F1',
          accent: '#3B82F6',
        },
        status: {
          supported: '#10B981',
          contradicted: '#EF4444',
          uncertain: '#F59E0B',
        }
      },
      boxShadow: {
        'glow-blue': '0 0 30px -5px rgba(37, 99, 235, 0.35)',
        'glow-sm': '0 0 15px -3px rgba(59, 130, 246, 0.25)',
        'panel': '0 10px 30px -10px rgba(2, 6, 23, 0.75)',
      }
    },
  },
  plugins: [],
}
