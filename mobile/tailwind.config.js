/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./hooks/**/*.{js,jsx,ts,tsx}",
    "./lib/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Slate + Indigo - semantic tokens (mirror frontend/src/styles/tokens.css)
        bg: {
          DEFAULT: "#f8fafc",      // slate-50
          subtle: "#f1f5f9",       // slate-100
        },
        surface: {
          DEFAULT: "#ffffff",      // white
          raised: "#ffffff",       // white
        },
        border: {
          DEFAULT: "#e2e8f0",      // slate-200
          strong: "#cbd5e1",       // slate-300
        },
        fg: {
          DEFAULT: "#0f172a",      // slate-900
          muted: "#475569",        // slate-600
          subtle: "#64748b",       // slate-500
        },
        accent: {
          DEFAULT: "#4f46e5",      // indigo-600
          hover: "#4338ca",        // indigo-700
          fg: "#ffffff",           // white on accent
          subtle: "#eef2ff",       // indigo-50
        },
        success: {
          DEFAULT: "#047857",      // emerald-700
          subtle: "#ecfdf5",
        },
        warning: {
          DEFAULT: "#b45309",      // amber-700
          subtle: "#fffbeb",
        },
        danger: {
          DEFAULT: "#be123c",      // rose-700
          subtle: "#fff1f2",
        },
        info: {
          DEFAULT: "#0369a1",      // sky-700
          subtle: "#f0f9ff",
        },
      },
    },
  },
  darkMode: "class",
  plugins: [],
};