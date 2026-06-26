import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        airbnb: "#FF385C",
        "airbnb-dark": "#D90B5E",
      },
      fontFamily: {
        sans: ["Nunito", "Inter", "sans-serif"],
        display: ["Nunito", "Inter", "sans-serif"],
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "24px",
      },
    },
  },
  plugins: [],
};
export default config;