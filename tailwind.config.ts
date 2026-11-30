import type { Config } from "tailwindcss";

/*
 * RentX design tokens — "wayfinding" theme.
 * Inspired by US interstate signage: sign green, reflective white, warning amber.
 *
 *   ink     #14212B  text, footer
 *   paper   #F2F4F1  page background
 *   sign    #0A5C45  primary brand / buttons / "cheaper than average"
 *   amber   #E8A317  "pricier than average" markers
 *   line    #D5DBD6  borders and dividers
 *   muted   #5B6770  secondary text
 */
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.{md,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#14212B",
        paper: "#F2F4F1",
        sign: {
          DEFAULT: "#0A5C45",
          deep: "#07463A",
          soft: "#E3EEE9"
        },
        amber: {
          DEFAULT: "#E8A317",
          soft: "#FBF0D6",
          ink: "#6B4A00"
        },
        line: "#D5DBD6",
        muted: "#5B6770",
        // Legacy token names kept so every existing page picks up the new theme.
        brand: {
          bg: "#F2F4F1",
          text: "#14212B",
          surface: "#FFFFFF",
          border: "#D5DBD6",
          muted: "#5B6770",
          focus: "#0A5C45",
          hover: "#E6EBE7",
          primary: "#14212B",
          secondary: "#0A5C45",
          secondaryHover: "#07463A",
          accent: "#0A5C45",
          accentHover: "#07463A"
        }
      },
      fontFamily: {
        sans: ["var(--font-overpass)", "system-ui", "sans-serif"],
        display: ["var(--font-overpass)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"]
      },
      borderRadius: {
        sign: "14px"
      },
      maxWidth: {
        prose: "68ch"
      }
    }
  },
  plugins: []
};

export default config;
