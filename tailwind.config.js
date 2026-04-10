/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // Esto es vital para que reconozca tus archivos .tsx
  ],
  theme: {
    extend: {
      colors: {
        // Aquí definimos el color de tu empresa para usarlo como 'bg-empresa'
        'empresa': {
          guinda: '#8B0000',
          azul: '#1e40af',
        }
      },
    },
  },
  plugins: [],
}