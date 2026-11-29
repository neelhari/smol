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
          DEFAULT: '#800020',
          dark: '#5E0F1A',
          light: '#9E1B32',
          subtle: '#80002010',
          hover: '#68001a',
        },
        ivory: {
          DEFAULT: '#F7ECD4',
          light: '#FAF3E3',
          dark: '#EAD7B5',
        },
        rustic: {
          DEFAULT: '#885A3C',
          light: '#A37250',
          dark: '#684026',
        },
        butter: {
          DEFAULT: '#FFF5E1',
          light: '#FFFAF0',
          dark: '#F5E4C4',
        },
        golden: {
          DEFAULT: '#D4AF7A',
          light: '#E5C99C',
          dark: '#B89255',
        },
        oxblood: '#5E0F1A',
        'warm-cream': '#EFE2C6',
        'soft-cream': '#F7E9D8',
        'porcelain': '#F8F3EA',
        'stone-charcoal': '#231B18',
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
