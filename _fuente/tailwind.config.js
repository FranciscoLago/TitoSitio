module.exports = {
  content: ['./index.html', './app.js'],
  theme: {
    extend: {
      colors: {
        cuero: { 950: '#120e0b', 900: '#1b1511', 800: '#271e18', 700: '#3a2c22', 600: '#54412f' },
        arena: { 50: '#fbf4e4', 100: '#f3e6c8', 200: '#e6d0a1', 300: '#cdb07a', 400: '#a88b5c' },
        oxido: { 400: '#e2683c', 500: '#cf4f24', 600: '#ad3c19' },
        oro: { 400: '#e8b65a', 500: '#d49b36' },
        salvia: { 400: '#8fae73', 500: '#6f9455' }
      },
      fontFamily: {
        logo: ['Rye', 'serif'],
        tit: ['"Barlow Condensed"', 'system-ui', 'sans-serif'],
        sans: ['Barlow', 'system-ui', 'sans-serif']
      },
      keyframes: {
        subir: { '0%': { transform: 'translateY(100%)' }, '100%': { transform: 'translateY(0)' } },
        aparecer: { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'none' } },
        caer: { '0%': { opacity: 0, transform: 'translateY(-40px) scale(.6)' }, '60%': { opacity: 1, transform: 'translateY(4px) scale(1.05)' }, '100%': { transform: 'none' } },
        onda: { '0%': { boxShadow: '0 0 0 0 rgba(207,79,36,.55)' }, '100%': { boxShadow: '0 0 0 22px rgba(207,79,36,0)' } },
        latido: { '0%,100%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.12)' } }
      },
      animation: {
        subir: 'subir .38s cubic-bezier(.2,.9,.25,1)',
        aparecer: 'aparecer .35s ease-out both',
        caer: 'caer .55s cubic-bezier(.3,1.4,.5,1) both',
        onda: 'onda 2.2s ease-out infinite',
        latido: 'latido 1.6s ease-in-out infinite'
      }
    }
  }
};
