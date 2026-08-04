import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        pine: {
          50: "#EEF5F3",
          100: "#D6E7E2",
          200: "#AECFC5",
          300: "#7FB3A3",
          400: "#4C9081",
          500: "#2E7264",
          600: "#1C5A4E",
          700: "#12463C",
          800: "#0E4D46",
          900: "#0A2E29",
          950: "#071F1B",
        },
        mist: {
          50: "#FAFBFA",
          100: "#F5F7F5",
          200: "#EBEFEC",
        },
        indigo: {
          400: "#7B79F2",
          500: "#4F46E5",
          600: "#3F37C9",
        },
        coral: {
          400: "#F58166",
          500: "#F2634B",
          600: "#DB4A32",
        },
        ink: {
          900: "#0B1F1C",
          800: "#122E29",
          700: "#1D3F38",
        },
        navy: {
          900: "#0B1F2A",
          800: "#112936",
          700: "#173347",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
      },
      boxShadow: {
        soft: "0 4px 24px -8px rgba(11, 31, 28, 0.12)",
        card: "0 2px 12px -2px rgba(11, 31, 28, 0.08)",
      },
      keyframes: {
        scanline: {
          "0%": { top: "0%" },
          "100%": { top: "100%" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.9)", opacity: "0.8" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        scanline: "scanline 2.4s ease-in-out infinite",
        pulseRing: "pulseRing 1.8s cubic-bezier(0.4,0,0.6,1) infinite",
        fadeUp: "fadeUp 0.6s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
