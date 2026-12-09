/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        burgundy: {
          DEFAULT: '#78182E',
          dark: '#4A0C1D',
          light: '#93223B',
          subtle: '#78182E10',
          hover: '#5E1123',
        },
        ivory: {
          DEFAULT: '#FFFFFF',
          light: '#FFFFFF',
          dark: '#F5F1EB',
        },
        rustic: {
          DEFAULT: '#885A3C',
          light: '#A37250',
          dark: '#684026',
        },
        butter: {
          DEFAULT: '#FAF5EE',
          light: '#FDFBF8',
          dark: '#F1E9DF',
        },
        golden: {
          DEFAULT: '#D4AF7A',
          light: '#E5C99C',
          dark: '#B89255',
        },
        oxblood: '#4A0C1D',
        'warm-cream': '#E6DDD2',
        'soft-cream': '#F7EDE2',
        'porcelain': '#FFFFFF',
        'stone-charcoal': '#1D1B1A',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Playfair Display', 'Georgia', 'serif'],
        cinzel: ['Cinzel', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(94, 15, 26, 0.06)',
        'card': '0 6px 24px -4px rgba(136, 90, 60, 0.08)',
        'floating': '0 12px 36px -6px rgba(128, 0, 32, 0.15)',
        'nav': '0 -4px 20px rgba(128, 0, 32, 0.05)',
      },
      borderRadius: {
        'pill': '9999px',
        'arch': '2.5rem 2.5rem 1.25rem 1.25rem',
      }
    },
  },
  plugins: [],
}
