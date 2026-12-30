/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      colors: {
        base: '#EAF0EA',
        'surface-white': '#FFFFFF',
        'accent-mint': '#1FAE96',
        mint: {
          50: '#E8F6F1',
          100: '#D4EFE6',
          400: '#25B899',
          500: '#1FAE96',
          600: '#18947B',
          700: '#12735D',
          800: '#0E5D4B',
        },
        ink: {
          primary: '#1A1D1F',
          secondary: '#6B7280',
        },
        subtle: '#E5E7EB',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(16 29 31 / 0.05)',
        'card-hover': '0 6px 18px -4px rgb(16 29 31 / 0.10)',
        drawer: '-12px 0 40px -12px rgb(16 29 31 / 0.18)',
        modal: '0 24px 56px -12px rgb(16 29 31 / 0.24)',
        preview: '0 28px 60px -16px rgb(16 29 31 / 0.30)',
      },
    },
  },
  plugins: [],
}
