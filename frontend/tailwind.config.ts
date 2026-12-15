import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // MediCore Max Healthcare Design System
        medical: {
          blue: "#0056B3",
          navy: "#102A43",
          teal: "#00A6A6",
          light: "#F5F9FC",
          success: "#16A34A",
          warning: "#F59E0B",
          error: "#DC2626",
          dark: "#0A192F",
        },
        mediblue: {
          50: "#F0F7FF",
          100: "#E0EFFE",
          200: "#BAE0FD",
          500: "#0056B3",
          600: "#004494",
          700: "#003575",
          800: "#102A43",
          900: "#0A1B2D",
          950: "#050E18",
        },
        mediteal: {
          50: "#F0FDFA",
          100: "#CCFBF1",
          500: "#00A6A6",
          600: "#008A8A",
          700: "#0F766E",
          900: "#134E4A",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Poppins", "Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
