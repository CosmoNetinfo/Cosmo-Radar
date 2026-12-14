import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cosmo: {
          blu: "#1d4ed8",
          cielo: "#38bdf8",
          notte: "#0b1220",
          carta: "#f6f8fc",
        },
      },
    },
  },
  plugins: [],
};
export default config;
