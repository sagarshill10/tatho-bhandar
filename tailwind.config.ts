import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#145C42",
        primaryDark: "#0E4530",
        secondary: "#EAF4EC",
        lightbg: "#F5F8F5",
        priceUp: "#D94343",
        ink: "#26312B",
        muted: "#6B7A70",
      },
      fontFamily: {
        sans: ["'Hind Siliguri'", "'Noto Sans Bengali'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
