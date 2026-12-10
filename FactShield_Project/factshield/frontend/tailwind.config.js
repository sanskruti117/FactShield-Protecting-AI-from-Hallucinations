/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          800: '#0F172A',
          900: '#0B1120',
          950: '#070A14',
        },
        brand: {
          blue: '#2563EB',
          purple: '#7C3AED',
          accent: '#3B82F6',
        },
        status: {
          supported: '#10B981',
          contradicted: '#EF4444',
          uncertain: '#F59E0B',
        }
      }
    },
  },
  plugins: [],
}
