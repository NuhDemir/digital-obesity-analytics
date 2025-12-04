/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // ==========================================
      // FONTLAR
      // ==========================================
      fontFamily: {
        logo: ["Sansita", "sans-serif"],
        heading: ["Lexend Zetta", "sans-serif"],
        body: ["Athiti", "sans-serif"],
      },

      // ==========================================
      // RENKLER
      // ==========================================
      colors: {
        // Ana Yeşil Tonları
        forest: {
          50: "#f0f9f4",
          100: "#daf1e4",
          200: "#b8e2cc",
          300: "#88ccab",
          400: "#56af85",
          500: "#3a7a62",
          600: "#2d5f4d",
          700: "#234d3e",
          800: "#1a3a2f",
          900: "#0f2a1f",
          950: "#0a1f17",
        },

        // Krem Tonları
        cream: {
          50: "#fdfcf9",
          100: "#f9f6f0",
          200: "#f5f0e6",
          300: "#e8dcc4",
          400: "#d4c4a8",
          500: "#b8a88c",
          600: "#9c8c70",
          700: "#807058",
          800: "#645844",
          900: "#4a4232",
        },

        // Vurgu Renkleri
        accent: {
          gold: "#c9a227",
          teal: "#2dd4bf",
          coral: "#fb7185",
        },

        // ShadCN Uyumu
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },

      // ==========================================
      // BORDER RADIUS
      // ==========================================
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },

      // ==========================================
      // ANİMASYONLAR
      // ==========================================
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "fade-up": "fadeUp 0.6s ease-out",
        "slide-in": "slideIn 0.5s ease-out",
        float: "float 6s ease-in-out infinite",
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        spotlight: "spotlight 8s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        spotlight: {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
      },

      // ==========================================
      // SPACING
      // ==========================================
      spacing: {
        18: "4.5rem",
        88: "22rem",
        128: "32rem",
      },

      // ==========================================
      // Z-INDEX
      // ==========================================
      zIndex: {
        60: "60",
        70: "70",
        80: "80",
        90: "90",
        100: "100",
      },

      // ==========================================
      // BACKDROP BLUR
      // ==========================================
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
