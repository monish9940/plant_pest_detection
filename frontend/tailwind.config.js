/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      animation: {
        'quantum-float': 'quantum-float 6s ease-in-out infinite',
        'circuit-trace': 'circuit-trace 2s linear forwards',
        'quantum-pulse': 'quantum-pulse 2s ease-in-out infinite'
      },
      keyframes: {
        'quantum-float': {
          '0%, 100%': { transform: 'translateY(0) translateX(0)', opacity: '0.6' },
          '25%': { transform: 'translateY(-20px) translateX(10px)', opacity: '1' },
          '50%': { transform: 'translateY(-10px) translateX(-5px)', opacity: '0.8' },
          '75%': { transform: 'translateY(-30px) translateX(15px)', opacity: '0.4' }
        },
        'circuit-trace': {
          '0%': { strokeDashoffset: '1000' },
          '100%': { strokeDashoffset: '0' }
        },
        'quantum-pulse': {
          '0%, 100%': { boxShadow: '0 0 5px rgba(16, 185, 129, 0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(16, 185, 129, 0.6), 0 0 40px rgba(6, 182, 212, 0.3)' }
        }
      },
      colors: {
        quantum: {
          bg: '#031116',
          card: '#071D26',
          border: '#17434B',
          borderGlow: '#0B2832',
          emerald: '#00E6A0',
          cyan: '#00D9F5',
          lime: '#00E6A0',
          text: '#F1F7FA',
          textMuted: '#9CB6C8',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        glow: '0 0 15px rgba(16, 185, 129, 0.5)',
        cyanGlow: '0 0 15px rgba(6, 182, 212, 0.5)',
      }
    },
  },
  plugins: [],
}
