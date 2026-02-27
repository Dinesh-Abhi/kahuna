/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}", "./global.css"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: '#0F52BA', // Sapphire Blue
        secondary: '#9370DB', // Light Purple/Violet
        action: '#FF7F50', // Coral
        background: '#FFFFF0', // Ivory
        surface: '#FFFFFF', // White
        surfaceLight: '#F3F4F6', // Gray 100
        textMain: '#1E293B', // Slate 800
        textMuted: '#64748B', // Slate 500
        success: '#10B981',
        danger: '#EF4444',
      }
    },
  },
  plugins: [],
}
