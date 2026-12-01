/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx,vue,svelte}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
        },
        surface: {
          black:    "#09090b",
          DEFAULT:  "#121215",
          elevated: "#1b1b20",
          hover:    "#222228",
        },
      },
      boxShadow: {
        "glow-sm": "0 0 12px -2px rgba(251,146,60,0.22)",
        "glow-md": "0 0 24px -4px rgba(251,146,60,0.22)",
        "glow-lg": "0 0 48px -8px rgba(251,146,60,0.45)",
      },
      keyframes: {
        "pulse-glow": {
          "0%,100%": { boxShadow: "0 0 12px -2px rgba(251,146,60,0.22)" },
          "50%":     { boxShadow: "0 0 24px 0 rgba(251,146,60,0.45)" },
        },
      },
      animation: {
        "pulse-glow": "pulse-glow 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};