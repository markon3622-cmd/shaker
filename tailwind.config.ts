import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        cairo: ["Cairo", "sans-serif"],
      },
      colors: {
        primary: {
          50:  "#f0f0ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
          800: "#3730a3",
          900: "#312e81",
        },
        surface: {
          1: "#ffffff",
          2: "#f8f9ff",
          3: "#f1f3fb",
        },
        wa: {
          user: "#dcf8c6",
          doctor: "#ffffff",
          bg: "#e5ddd5",
          header: "#075e54",
          input: "#f0f0f0",
          send: "#25d366",
        },
        slate: {
          50:  "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          300: "#cbd5e1",
          400: "#94a3b8",
          500: "#64748b",
          600: "#475569",
          700: "#334155",
          800: "#1e293b",
          900: "#0f172a",
        },
      },
      boxShadow: {
        "card-sm": "0 1px 4px rgba(99,102,241,0.08), 0 1px 2px rgba(0,0,0,0.04)",
        "card-md": "0 4px 16px rgba(99,102,241,0.10), 0 2px 6px rgba(0,0,0,0.06)",
        "card-lg": "0 8px 32px rgba(99,102,241,0.12), 0 4px 12px rgba(0,0,0,0.08)",
        "btn":     "0 4px 16px rgba(99,102,241,0.30)",
        "btn-hover":"0 8px 28px rgba(99,102,241,0.40)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};

export default config;
