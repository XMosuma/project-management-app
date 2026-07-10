/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      colors: {
        ink: '#1F2422',
        paper: '#FAFAF8',
        accent: {
          DEFAULT: '#0F766E',
          light: '#14958A',
          dark: '#0B5750',
        },
      },
    },
  },
  plugins: [],
}
