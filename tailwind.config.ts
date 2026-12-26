import type { Config } from "tailwindcss"

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "var(--font-ethiopic)", "Inter", "Segoe UI", "sans-serif"],
        display: ["var(--font-display)", "var(--font-ethiopic)", "var(--font-inter)", "Georgia", "serif"],
        amharic: ["var(--font-ethiopic)", "Noto Sans Ethiopic", "sans-serif"],
      },
      colors: {
        background: token("background"),
        cream: token("cream"),
        surface: token("surface"),
        card: token("card"),
        foreground: token("foreground"),
        secondary: token("secondary"),
        primary: token("primary"),
        brand: token("brand"),
        deep: token("deep"),
        forest: token("forest"),
        brandsoft: token("brand-soft"),
        brtint: token("br-tint"),
        accent: token("accent"),
        gold: token("gold"),
        goldbright: token("gold-bright"),
        golddeep: token("gold-deep"),
        goldink: token("gold-ink"),
        goldsoft: token("gold-soft"),
        border: token("border"),
        line: token("line"),
        muted: token("muted"),
        ok: token("ok"),
        oksoft: token("ok-soft"),
        warn: token("warn"),
        warnsoft: token("warn-soft"),
        danger: token("danger"),
        dangersoft: token("danger-soft"),
        info: token("info"),
        infosoft: token("info-soft"),
      },
      borderRadius: {
        xl: "0.9rem",
        "2xl": "1.15rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        soft: "var(--shadow-soft)",
        lift: "var(--shadow-lift)",
        pill: "var(--shadow-pill)",
        gold: "var(--shadow-gold)",
        glass: "var(--shadow-glass)",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        sheen: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        rise: "rise 0.45s cubic-bezier(0.22, 1, 0.36, 1) both",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}

export default config
