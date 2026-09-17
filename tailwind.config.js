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
        // Sol caoutchouc de salle — le fond ne porte jamais la couleur, seule la donnée la porte
        dark: {
          bg: '#0B0A09',
          surface: '#151412',
          elevated: '#1F1D1A',
          border: '#2A2824',
        },
        // Code couleur des disques olympiques — la couleur EST le poids
        plate: {
          red: '#E5484D',    // 25kg
          blue: '#3B82C4',   // 20kg
          yellow: '#E8B93B', // 15kg
          green: '#3FA66B',  // 10kg
          white: '#EDE9E3',  // 5kg / neutre
        },
        primary: {
          DEFAULT: '#E5484D',
          hover: '#F16468',
          active: '#C93A3F',
        },
        success: '#3FA66B',
        warning: '#E8B93B',
        danger: '#E5484D',
        text: {
          primary: '#F5F3EF',
          secondary: '#A8A29A',
          tertiary: '#6B665F',
        }
      },

      fontFamily: {
        display: ['"Barlow Condensed"', 'Oswald', 'sans-serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },

      // Espacements optimisés touch
      spacing: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-left': 'env(safe-area-inset-left)',
        'safe-right': 'env(safe-area-inset-right)',
        'touch': '44px', // Minimum touch target iOS
      },

      minHeight: {
        'touch': '44px',
      },
      minWidth: {
        'touch': '44px',
      },

      // Rayons "usinés" — machined, pas de pilules douces génériques
      borderRadius: {
        'plate': '10px',
        'plate-lg': '14px',
        'plate-xl': '18px',
      },

      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'fade-out': 'fadeOut 0.2s ease-in-out',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-down': 'slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-subtle': 'pulseSubtle 2s infinite',
        'shake': 'shake 0.5s ease-in-out',
        'scale-in': 'scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        'strike-in': 'strikeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
      },

      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        strikeIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0', filter: 'blur(2px)' },
          '60%': { transform: 'scale(1.02)', opacity: '1', filter: 'blur(0)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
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
      },

      // Ombres réelles: décalage + flou, jamais un halo plat
      boxShadow: {
        'plate': '0 3px 10px rgba(0, 0, 0, 0.35), 0 1px 2px rgba(0, 0, 0, 0.4)',
        'plate-lg': '0 12px 32px rgba(0, 0, 0, 0.45), 0 2px 6px rgba(0, 0, 0, 0.35)',
        'plate-glow-red': '0 8px 24px -6px rgba(229, 72, 77, 0.45)',
        'plate-glow-blue': '0 8px 24px -6px rgba(59, 130, 196, 0.45)',
        'plate-glow-yellow': '0 8px 24px -6px rgba(232, 185, 59, 0.4)',
        'plate-glow-green': '0 8px 24px -6px rgba(63, 166, 107, 0.45)',
      },
    },
  },
  plugins: [],
}
