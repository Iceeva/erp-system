/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Sora', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Palette de marque "ERP Pro" — indigo profond + accent ambre.
        // On remappe directement les échelles Tailwind "blue" / "indigo"
        // utilisées dans tout le codebase existant : chaque `bg-blue-600`,
        // `text-indigo-500`, etc. hérite automatiquement de la nouvelle
        // identité visuelle, sans toucher aux ~30 pages une par une.
        blue: {
          50: '#eef2f9', 100: '#dbe3f1', 200: '#b3c2e0', 300: '#8aa1cf',
          400: '#4d6aa8', 500: '#2b3a67', 600: '#232f56', 700: '#1c2645',
          800: '#151c34', 900: '#0f1425',
        },
        indigo: {
          50: '#eef2f9', 100: '#dbe3f1', 200: '#b3c2e0', 300: '#8aa1cf',
          400: '#4d6aa8', 500: '#2b3a67', 600: '#232f56', 700: '#1c2645',
          800: '#151c34', 900: '#0f1425',
        },
        primary: {
          50: '#eef2f9', 100: '#dbe3f1', 200: '#b3c2e0', 300: '#8aa1cf',
          400: '#4d6aa8', 500: '#2b3a67', 600: '#232f56', 700: '#1c2645',
          800: '#151c34', 900: '#0f1425',
        },
        teal: {
          50: '#e9f7f5', 100: '#c9ece7', 200: '#96d9d0', 300: '#5fc2b5',
          400: '#2fa79a', 500: '#147d74', 600: '#106661', 700: '#0d514e',
          800: '#0a3f3d', 900: '#072d2c',
        },
        amber: {
          50: '#fdf6e8', 100: '#fbebc7', 200: '#f6d78c', 300: '#f0c158',
          400: '#e8a33d', 500: '#d68e26', 600: '#b3721c', 700: '#8a5817',
          800: '#634010', 900: '#402a0a',
        },
        paper: '#f7f5ef',
        ink: '#10151f',
        success: '#1f9d6c',
        warning: '#d68e26',
        danger: '#d8564a',
        info: '#2fa79a',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-in': 'slideIn 0.4s ease-out',
        'bounce-slow': 'bounce 2s infinite',
      },
    },
  },
  plugins: [],
}
