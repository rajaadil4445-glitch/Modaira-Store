import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          charcoal: "#211D1A",
          brand: "#060403",
        },
        secondary: {
          stone: "#F0EAE0",
        },
        surface: {
          base: "#FDF8F7",
        },
        antique: {
          bronze: "#96723F",
        },
        wine: "#5C2A34",
        outline: {
          muted: "#DED7CC",
          default: "#7E756F",
          variant: "#D0C4BD",
        },
      },
      fontFamily: {
        display: ["var(--font-bodoni-moda)", "serif"],
        body: ["var(--font-hanken-grotesk)", "sans-serif"],
      },
      borderRadius: {
        none: "0px",
        sm: "0px",
        md: "0px",
        lg: "0px",
        xl: "0px",
      },
    },
  },
  plugins: [],
};

export default config;
