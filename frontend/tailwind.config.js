/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f2fa', 100: '#e5e8f4', 200: '#c9cfe6', 300: '#aab4d7',
          400: '#7e8dc1', 500: '#5367a7', 600: '#3d528f', 700: '#293B83',
          800: '#1d2b68', 900: '#101C50', 950: '#0b143d',
        },
        teal: {
          50: '#eaf7f3', 100: '#d4eee6', 200: '#a8ddcc', 300: '#76c8ad',
          400: '#45b38e', 500: '#159B75', 600: '#0d8062', 700: '#116a53',
          800: '#125441', 900: '#104535',
        },
        indigo: { 50: '#F5F4FA', 100: '#E9E8FF', 200: '#d6d4fb', 300: '#b8b4f3', 400: '#9993ed', 500: '#7770E8', 600: '#645dda', 700: '#5149c0', 800: '#403b99', 900: '#34317a' },
        electric: { 50: '#eff4fd', 100: '#dce7fa', 200: '#bfd2f3', 300: '#99b5e9', 400: '#7296dd', 500: '#4776D0', 600: '#3863b6', 700: '#2e5297', 800: '#293B83', 900: '#223369' },
        lavender: { 50: '#F5F4FA', 100: '#F0EFF7', 200: '#E9E8FF', 300: '#d6d4fb' },
        ink: { DEFAULT: '#30364B', secondary: '#73788B' },
        success: { 50: '#eaf7f3', 100: '#d4eee6', 200: '#a8ddcc', 600: '#159B75', 700: '#116a53', 800: '#104535' },
        warning: { 50: '#fdf6e9', 100: '#faedcf', 200: '#f3d99e', 600: '#E6A23C', 700: '#b8791d', 800: '#805316' },
        danger: { 50: '#fdf0f1', 100: '#f9dfe2', 200: '#f2bdc3', 600: '#DC5B65', 700: '#b93f4a', 800: '#8f303a' },
        rose: { 50: '#fdf0f1', 100: '#f9dfe2', 200: '#f2bdc3', 300: '#e9959d', 400: '#e27680', 500: '#DC5B65', 600: '#DC5B65', 700: '#b93f4a', 800: '#8f303a', 900: '#712832' },
        amber: { 50: '#fdf6e9', 100: '#faedcf', 200: '#f3d99e', 300: '#ecc76d', 400: '#e8b34f', 500: '#E6A23C', 600: '#E6A23C', 700: '#b8791d', 800: '#805316', 900: '#633f12' },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(16, 28, 80, 0.06), 0 1px 2px -1px rgba(16, 28, 80, 0.05)',
        'card-hover': '0 8px 18px -6px rgba(16, 28, 80, 0.12)',
      },
    },
  },
  plugins: [],
};
