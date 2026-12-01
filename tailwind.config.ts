import type { Config } from "tailwindcss";

/*
 * RentX design tokens: premium travel-and-real-estate magazine, photo-led.
 *
 *   ink         #0B1220  text, dark sections, footer
 *   mist        #F4F6FA  alternate section backgrounds
 *   surface     #FFFFFF  page and card background
 *   brand       #2557D6  buttons, links, active states
 *   brand-dark  #1B3FA0  hover state for brand
 *   cheaper     #12B76A  data only: below US average
 *   pricier     #F79009  data only: above US average
 *   line        #E4E8F0  borders
 *   muted       #5B6478  secondary text
 *
 * Legacy names (paper, sign, amber) are mapped onto the new palette so older markup keeps working
 * while it is migrated; new code should use the names above.
 */
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}", "./content/**/*.{md,mdx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B1220",
        mist: "#F4F6FA",
        surface: "#FFFFFF",
        brand: {
          DEFAULT: "#2557D6",
          dark: "#1B3FA0",
          soft: "#E9EFFC",
          // Legacy nested names used by older markup (text-brand-text, bg-brand-bg, ...)
          text: "#0B1220",
          muted: "#5B6478",
          primary: "#0B1220",
          secondary: "#2557D6",
          accent: "#2557D6",
          accentHover: "#1B3FA0",
          secondaryHover: "#1B3FA0",
          bg: "#F4F6FA",
          surface: "#FFFFFF",
          hover: "#E9EFFC",
          border: "#E4E8F0",
          focus: "#2557D6"
        },
        cheaper: {
          DEFAULT: "#12B76A",
          soft: "#E3F7EE",
          ink: "#05603A"
        },
        pricier: {
          DEFAULT: "#F79009",
          soft: "#FEF0DC",
          ink: "#93370D"
        },
        line: "#E4E8F0",
        muted: "#5B6478",
        // Legacy aliases
        paper: "#F4F6FA",
        sign: {
          DEFAULT: "#2557D6",
          deep: "#1B3FA0",
          soft: "#E9EFFC"
        },
        amber: {
          DEFAULT: "#F79009",
          soft: "#FEF0DC",
          ink: "#93370D"
        }
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        serif: ["var(--font-fraunces)", "Georgia", "serif"]
      },
      borderRadius: {
        card: "20px",
        sign: "20px"
      },
      boxShadow: {
        lift: "0 10px 30px -12px rgb(11 18 32 / 0.25)",
        sheet: "0 -12px 40px -12px rgb(11 18 32 / 0.35)"
      },
      maxWidth: {
        prose: "68ch",
        site: "1240px"
      },
      keyframes: {
        "bubble-in": { from: { opacity: "0", transform: "scale(0.92)" }, to: { opacity: "1", transform: "scale(1)" } },
        "sheet-up": { from: { transform: "translateY(100%)" }, to: { transform: "translateY(0)" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } }
      },
      animation: {
        "bubble-in": "bubble-in 200ms cubic-bezier(0.2, 0.9, 0.3, 1.2) both",
        "sheet-up": "sheet-up 260ms cubic-bezier(0.2, 0.8, 0.2, 1) both",
        "fade-in": "fade-in 160ms ease-out both"
      }
    }
  },
  plugins: []
};

export default config;
