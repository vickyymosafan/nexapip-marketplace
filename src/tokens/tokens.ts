/**
 * Token primitif dan semantik kanonik NexaPip Marketplace (Orvyn Charcoal + Chartreuse-Lime).
 * Mode: Dark-Only Pitch Charcoal-Black (#090A09) dengan aksen fungsional Chartreuse-Lime (#C8F970).
 * Seluruh pasangan teks/latar memenuhi kontras WCAG 2.2 AA (>= 4.5:1).
 */
export const PRIMITIVE_TOKENS = {
  charcoal950: "#090A09",
  charcoal900: "#101210",
  charcoal850: "#161916",
  charcoal800: "#1D211D",
  border700: "#1F231F",
  border600: "#2D332C",
  ash500: "#7E857E",
  ash400: "#8E958E",
  ash300: "#C3C8C2",
  ash100: "#F4F6F4",
  lime400: "#C8F970",
  lime300: "#D7FB94",
  lime500: "#A3DC47",
  lime950: "#141D0B",
  amber500: "#EAB308",
  amber400: "#FACC15",
  amber950: "#261E07",
  mint400: "#86EFAC",
  red500: "#EF4444",
  red400: "#F87171",
  red950: "#2B1012",
} as const;

export const SEMANTIC_TOKENS = {
  dark: {
    canvas: PRIMITIVE_TOKENS.charcoal950,
    surface: PRIMITIVE_TOKENS.charcoal900,
    surfaceRaised: PRIMITIVE_TOKENS.charcoal850,
    surfaceInteractive: PRIMITIVE_TOKENS.charcoal800,
    border: PRIMITIVE_TOKENS.border700,
    borderStrong: PRIMITIVE_TOKENS.border600,
    textPrimary: PRIMITIVE_TOKENS.ash100,
    textSecondary: PRIMITIVE_TOKENS.ash300,
    textMuted: PRIMITIVE_TOKENS.ash400,
    headlineMuted: PRIMITIVE_TOKENS.ash500,
    accentPrimary: PRIMITIVE_TOKENS.lime400,
    accentPrimaryHover: PRIMITIVE_TOKENS.lime300,
    accentPrimaryOn: PRIMITIVE_TOKENS.charcoal950,
    accentWarning: PRIMITIVE_TOKENS.amber400,
    danger: PRIMITIVE_TOKENS.red400,
    focusRing: PRIMITIVE_TOKENS.lime400,
  },
} as const;
