/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8F7F2',
        surface: '#FFFEFA',
        ink: '#20251F',
        muted: '#62685F',
        forest: '#073F32',
        'forest-deep': '#052F25',
        emerald: {
          DEFAULT: '#008964',
          soft: '#149B76',
        },
        mint: '#9BD8BA',
        sage: '#E9EFE5',
        'sage-strong': '#DCE5D7',
        border: '#DADDD3',
        cloud: '#E9DFC2',
        'cloud-soft': '#F3EEDB',
        warning: {
          bg: '#FFF0C2',
          fg: '#795A10',
        },
        error: {
          bg: '#F6E4DF',
          fg: '#943D31',
        },
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
      },
      borderRadius: {
        card: '1rem',
        frame: '1.375rem',
      },
      boxShadow: {
        nav: '0 8px 32px rgba(7, 63, 50, 0.08), 0 1px 2px rgba(7, 63, 50, 0.04)',
        frame: '0 24px 64px rgba(7, 63, 50, 0.14), 0 2px 8px rgba(7, 63, 50, 0.06)',
        soft: '0 4px 20px rgba(7, 63, 50, 0.05)',
        dialog: '0 28px 80px rgba(7, 63, 50, 0.18)',
      },
      maxWidth: {
        content: '1200px',
        editorial: '720px',
        nav: '1100px',
      },
    },
  },
  plugins: [],
};
