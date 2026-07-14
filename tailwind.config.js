export default {
  content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#EBE3C4',
          light: '#F5F1E3'
        },
        sage: {
          light: '#B7C4A8',
          DEFAULT: '#8FA482',
          dark: '#7A8F6E'
        },
        brown: {
          DEFAULT: '#6B4A22',
          dark: '#5A3D1C',
          light: '#8B6B42'
        },
        surface: {
          DEFAULT: '#F5F5EE',
          canvas: '#F2F1EC'
        },
        text: {
          primary: '#2B2620',
          secondary: '#6B6560',
          muted: '#9B9590'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}