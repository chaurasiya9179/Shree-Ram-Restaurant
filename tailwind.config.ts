import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        burgundy: {
          950: "#1F040A",
          900: "#2E0610",
          800: "#430816",
          700: "#5C0A1E",
          600: "#7A142D",
          500: "#981F3D",
          100: "#F7E6EA",
        },
        gold: {
          900: "#5C4312",
          700: "#8E6B23",
          600: "#B38B36",
          500: "#C8A049",
          400: "#D4AF37",
          300: "#E5C778",
          200: "#F1DC9E",
          100: "#FAF2D8",
        },
        ivory: {
          50: "#FDFBF7",
          100: "#FAF6EE",
          200: "#F4ECE0",
          300: "#E9DCC8",
          400: "#D9C4A5",
        },
        ink: {
          900: "#1F0B10",
          700: "#4A2730",
          500: "#725059",
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "royal-radial":
          "radial-gradient(circle at top center, rgba(200, 160, 73, 0.16), transparent 60%)",
        "burgundy-silk":
          "linear-gradient(135deg, #2E0610 0%, #5C0A1E 50%, #380613 100%)",
        "gold-shimmer":
          "linear-gradient(110deg, #B38B36 0%, #E5C778 45%, #C8A049 100%)",
      },
      boxShadow: {
        royal: "0 20px 50px -15px rgba(31, 4, 10, 0.35)",
        "gold-glow": "0 0 32px rgba(212, 175, 55, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
