/**
 * Digital Obesity - Theme Configuration
 * Centralized theme management for colors, fonts, and design tokens
 */

export const theme = {
  // Colors
  colors: {
    primary: {
      darkest: "#0a1f17",
      darker: "#0f2a1f",
      dark: "#1a3a2f",
      DEFAULT: "#234d3e",
      light: "#2d5f4d",
      lighter: "#3a7a62",
    },
    cream: {
      light: "#f5f0e6",
      DEFAULT: "#e8dcc4",
      dark: "#d4c4a8",
      muted: "#b8a88c",
    },
    accent: {
      gold: "#c9a227",
      teal: "#2dd4bf",
      coral: "#fb7185",
    },
    neutral: {
      white: "#ffffff",
      black: "#000000",
      gray: {
        100: "#f3f4f6",
        200: "#e5e7eb",
        300: "#d1d5db",
        400: "#9ca3af",
        500: "#6b7280",
        600: "#4b5563",
        700: "#374151",
        800: "#1f2937",
        900: "#111827",
      },
    },
  },

  // Fonts
  fonts: {
    logo: "'Sansita', sans-serif",
    heading: "'Lexend Zetta', sans-serif",
    body: "'Athiti', sans-serif",
    fallback: "system-ui, -apple-system, sans-serif",
  },

  // Font Weights
  fontWeights: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  },

  // Spacing
  spacing: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
    xl: "2rem",
    "2xl": "3rem",
    "3xl": "4rem",
    "4xl": "6rem",
    "5xl": "8rem",
  },

  // Border Radius
  borderRadius: {
    none: "0",
    sm: "0.25rem",
    DEFAULT: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.5rem",
    "2xl": "2rem",
    full: "9999px",
  },

  // Shadows
  shadows: {
    sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    DEFAULT: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
    md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
    lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
    xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
    glow: "0 0 40px rgba(45, 212, 191, 0.3)",
    spotlight: "0 0 120px 60px rgba(232, 220, 196, 0.08)",
  },

  // Gradients
  gradients: {
    background:
      "linear-gradient(135deg, #1a3a2f 0%, #0f2a1f 50%, #0a1f17 100%)",
    spotlight:
      "radial-gradient(ellipse at 70% 50%, rgba(232, 220, 196, 0.08) 0%, transparent 60%)",
    button: "linear-gradient(135deg, #2d5f4d 0%, #1a3a2f 100%)",
    overlay:
      "linear-gradient(180deg, transparent 0%, rgba(10, 31, 23, 0.8) 100%)",
  },

  // Transitions
  transitions: {
    fast: "150ms ease",
    DEFAULT: "300ms ease",
    slow: "500ms ease",
    slower: "700ms ease",
  },

  // Z-Index
  zIndex: {
    base: 0,
    dropdown: 10,
    sticky: 20,
    fixed: 30,
    modalBackdrop: 40,
    modal: 50,
    popover: 60,
    tooltip: 70,
  },

  // Breakpoints
  breakpoints: {
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
    "2xl": "1536px",
  },
};

// CSS Variables Helper
export const cssVariables = `
  :root {
    --color-primary-darkest: ${theme.colors.primary.darkest};
    --color-primary-darker: ${theme.colors.primary.darker};
    --color-primary-dark: ${theme.colors.primary.dark};
    --color-primary: ${theme.colors.primary.DEFAULT};
    --color-primary-light: ${theme.colors.primary.light};
    --color-primary-lighter: ${theme.colors.primary.lighter};
    
    --color-cream-light: ${theme.colors.cream.light};
    --color-cream: ${theme.colors.cream.DEFAULT};
    --color-cream-dark: ${theme.colors.cream.dark};
    --color-cream-muted: ${theme.colors.cream.muted};
    
    --font-logo: ${theme.fonts.logo};
    --font-heading: ${theme.fonts.heading};
    --font-body: ${theme.fonts.body};
    
    --gradient-background: ${theme.gradients.background};
    --gradient-spotlight: ${theme.gradients.spotlight};
  }
`;

export default theme;
