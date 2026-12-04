/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      /* Custom bakery color palette */
      colors: {
        "pastel-pink": "#FFF0F5",    // Primary background color
        "blush": "#FFC1D6",          // Accent and hover states
        "rose": "#F48FB1",           // Buttons, highlights, active states
        "gold": "#D4AF37",           // Premium/luxury accents
        "gold-dark": "#9E7C2F",      // Dark gold for text emphasis
      },
      /* Typography — Inter font from Google Fonts */
      fontFamily: {
        inter: ["Inter", "sans-serif"],
      },
      /* Consistent border radius */
      borderRadius: {
        DEFAULT: "8px",
      },
      /* Custom animation keyframes for ScrollReveal compatibility */
      keyframes: {
        "slide-in-left": {
          "0%": { transform: "translateX(-100px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        "zoom-in": {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "fade-up": {
          "0%": { transform: "translateY(30px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
      animation: {
        "slide-in-left": "slide-in-left 0.6s ease-out",
        "zoom-in": "zoom-in 0.5s ease-out",
        "fade-up": "fade-up 0.6s ease-out",
      },
    },
  },
  plugins: [],
};
