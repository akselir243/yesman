import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: "#00ff88",
        "accent-dim": "#00cc6a",
        surface: "#0a0a0f",
        "surface-1": "#12121a",
        "surface-2": "#1a1a25",
        "surface-3": "#222233",
        border: "#2a2a3a",
      },
      fontFamily: {
        mono: ["var(--font-mono)", '"JetBrains Mono"', '"Fira Code"', "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
