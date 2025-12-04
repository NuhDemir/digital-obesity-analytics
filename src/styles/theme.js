/**
 * Digital Obesity - Merkezi Tema Yönetimi
 * Tüm renkler, fontlar ve tasarım tokenleri burada yönetilir
 */

export const theme = {
  // ==========================================
  // RENK PALETİ
  // ==========================================
  colors: {
    // Ana Yeşil Gradient Tonları
    primary: {
      darkest: "#0a1f17", // En koyu yeşil
      darker: "#0f2a1f", // Koyu yeşil
      dark: "#1a3a2f", // Orta koyu yeşil
      DEFAULT: "#234d3e", // Ana yeşil
      light: "#2d5f4d", // Açık yeşil
      lighter: "#3a7a62", // Daha açık yeşil
    },

    // Krem/Bej Metin Renkleri
    cream: {
      light: "#f5f0e6", // En açık krem
      DEFAULT: "#e8dcc4", // Ana krem (başlıklar)
      dark: "#d4c4a8", // Koyu krem
      muted: "#b8a88c", // Soluk krem (alt metinler)
    },

    // Vurgu Renkleri
    accent: {
      gold: "#c9a227", // Altın vurgu
      teal: "#2dd4bf", // Turkuaz vurgu
      coral: "#fb7185", // Mercan vurgu
    },

    // Nötr Renkler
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

  // ==========================================
  // FONTlar
  // ==========================================
  fonts: {
    // Sansita - Logo ve marka için
    logo: "'Sansita', sans-serif",

    // Lexend Zetta - Büyük başlıklar için
    heading: "'Lexend Zetta', sans-serif",

    // Athiti - Genel metin ve body için
    body: "'Athiti', sans-serif",

    // Yedek fontlar
    fallback: "system-ui, -apple-system, sans-serif",
  },

  // ==========================================
  // FONT AĞIRLIKLARI
  // ==========================================
  fontWeights: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  },

  // ==========================================
  // SPACING (Boşluklar)
  // ==========================================
  spacing: {
    xs: "0.25rem", // 4px
    sm: "0.5rem", // 8px
    md: "1rem", // 16px
    lg: "1.5rem", // 24px
    xl: "2rem", // 32px
    "2xl": "3rem", // 48px
    "3xl": "4rem", // 64px
    "4xl": "6rem", // 96px
    "5xl": "8rem", // 128px
  },

  // ==========================================
  // BORDER RADIUS
  // ==========================================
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

  // ==========================================
  // GÖLGEler
  // ==========================================
  shadows: {
    sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    DEFAULT: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
    md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
    lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
    xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
    glow: "0 0 40px rgba(45, 212, 191, 0.3)",
    spotlight: "0 0 120px 60px rgba(232, 220, 196, 0.08)",
  },

  // ==========================================
  // GRADİENTLER
  // ==========================================
  gradients: {
    // Ana arka plan gradienti
    background:
      "linear-gradient(135deg, #1a3a2f 0%, #0f2a1f 50%, #0a1f17 100%)",

    // Hero spotlight efekti
    spotlight:
      "radial-gradient(ellipse at 70% 50%, rgba(232, 220, 196, 0.08) 0%, transparent 60%)",

    // Buton gradienti
    button: "linear-gradient(135deg, #2d5f4d 0%, #1a3a2f 100%)",

    // Overlay gradienti
    overlay:
      "linear-gradient(180deg, transparent 0%, rgba(10, 31, 23, 0.8) 100%)",
  },

  // ==========================================
  // ANİMASYONLAR
  // ==========================================
  transitions: {
    fast: "150ms ease",
    DEFAULT: "300ms ease",
    slow: "500ms ease",
    slower: "700ms ease",
  },

  // ==========================================
  // Z-INDEX
  // ==========================================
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

  // ==========================================
  // BREAKPOINTS (Responsive)
  // ==========================================
  breakpoints: {
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
    "2xl": "1536px",
  },
};

// CSS değişkenleri için yardımcı
export const cssVariables = `
  :root {
    /* Primary Colors */
    --color-primary-darkest: ${theme.colors.primary.darkest};
    --color-primary-darker: ${theme.colors.primary.darker};
    --color-primary-dark: ${theme.colors.primary.dark};
    --color-primary: ${theme.colors.primary.DEFAULT};
    --color-primary-light: ${theme.colors.primary.light};
    --color-primary-lighter: ${theme.colors.primary.lighter};
    
    /* Cream Colors */
    --color-cream-light: ${theme.colors.cream.light};
    --color-cream: ${theme.colors.cream.DEFAULT};
    --color-cream-dark: ${theme.colors.cream.dark};
    --color-cream-muted: ${theme.colors.cream.muted};
    
    /* Fonts */
    --font-logo: ${theme.fonts.logo};
    --font-heading: ${theme.fonts.heading};
    --font-body: ${theme.fonts.body};
    
    /* Gradients */
    --gradient-background: ${theme.gradients.background};
    --gradient-spotlight: ${theme.gradients.spotlight};
  }
`;

export default theme;
