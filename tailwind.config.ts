import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        graphite: {
          950: "#090d12",
          900: "#101820",
          800: "#182430",
          700: "#243242",
        },
        safety: {
          amber: "#f5a524",
          red: "#ef4444",
          green: "#22c55e",
          blue: "#38bdf8",
        },
      },
      boxShadow: {
        panel: "0 18px 60px rgba(0, 0, 0, 0.28)",
      },
    },
  },
  plugins: [],
};

export default config;
