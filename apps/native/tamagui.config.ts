import { createAnimations } from "@tamagui/animations-react-native";
import { createInterFont } from "@tamagui/font-inter";
import { createMedia } from "@tamagui/react-native-media-driver";
import { shorthands } from "@tamagui/shorthands";
import { themes, tokens as defaultTokens } from "@tamagui/themes";
import { createTamagui, createTokens } from "tamagui";

const animations = createAnimations({
  fast: {
    type: "spring",
    damping: 20,
    mass: 1.2,
    stiffness: 250,
  },
  medium: {
    type: "spring",
    damping: 15,
    mass: 1,
    stiffness: 150,
  },
  slow: {
    type: "spring",
    damping: 20,
    stiffness: 60,
  },
  bouncy: {
    type: "spring",
    damping: 9,
    mass: 0.9,
    stiffness: 150,
  },
  lazy: {
    type: "spring",
    damping: 18,
    stiffness: 50,
  },
  quick: {
    type: "spring",
    damping: 20,
    mass: 1.2,
    stiffness: 350,
  },
});

const headingFont = createInterFont({
  size: {
    1: 12,
    2: 14,
    3: 16,
    4: 18,
    5: 20,
    6: 24,
    7: 28,
    8: 32,
    9: 40,
    10: 48,
    11: 56,
    12: 64,
  },
  weight: {
    1: "400",
    2: "500",
    3: "600",
    4: "700",
    5: "800",
  },
  face: {
    700: { normal: "InterBold" },
    600: { normal: "InterSemiBold" },
    500: { normal: "InterMedium" },
    400: { normal: "InterRegular" },
  },
});

const bodyFont = createInterFont(
  {
    face: {
      700: { normal: "InterBold" },
      600: { normal: "InterSemiBold" },
      500: { normal: "InterMedium" },
      400: { normal: "InterRegular" },
    },
  },
  {
    sizeSize: (size) => Math.round(size * 1.1),
    sizeLineHeight: (size) => Math.round(size * 1.5),
  }
);

// Modern dark color palette
const customTokens = createTokens({
  ...defaultTokens,
  color: {
    ...defaultTokens.color,
    // Dark backgrounds
    background: "#0a0a0f",
    backgroundHover: "#12121a",
    backgroundPress: "#0d0d14",
    backgroundFocus: "#12121a",
    backgroundStrong: "#06060a",
    backgroundSoft: "#16161f",

    // Cards and surfaces
    surface: "#12121a",
    surfaceHover: "#1a1a25",
    surfacePress: "#0f0f17",
    surfaceBorder: "#2a2a3a",

    // Primary accent - electric purple/blue
    primary: "#8b5cf6",
    primaryHover: "#a78bfa",
    primaryPress: "#7c3aed",
    primarySoft: "rgba(139, 92, 246, 0.15)",

    // Secondary accent - cyan/teal
    secondary: "#06b6d4",
    secondaryHover: "#22d3ee",
    secondaryPress: "#0891b2",
    secondarySoft: "rgba(6, 182, 212, 0.15)",

    // Accent gradient colors
    gradientStart: "#8b5cf6",
    gradientEnd: "#06b6d4",

    // Text colors
    text: "#f8fafc",
    textMuted: "#94a3b8",
    textSubtle: "#64748b",
    textDisabled: "#475569",

    // Borders
    border: "#2a2a3a",
    borderHover: "#3f3f50",
    borderFocus: "#8b5cf6",

    // Status colors
    success: "#10b981",
    successSoft: "rgba(16, 185, 129, 0.15)",
    warning: "#f59e0b",
    warningSoft: "rgba(245, 158, 11, 0.15)",
    error: "#ef4444",
    errorSoft: "rgba(239, 68, 68, 0.15)",
    info: "#3b82f6",
    infoSoft: "rgba(59, 130, 246, 0.15)",

    // Overlay
    overlay: "rgba(0, 0, 0, 0.7)",

    // Glass effect
    glass: "rgba(18, 18, 26, 0.8)",
    glassBorder: "rgba(255, 255, 255, 0.1)",
  },
  space: {
    ...defaultTokens.space,
    micro: 2,
    tiny: 4,
    small: 8,
    medium: 16,
    large: 24,
    xlarge: 32,
    xxlarge: 48,
    huge: 64,
  },
  radius: {
    ...defaultTokens.radius,
    small: 8,
    medium: 12,
    large: 16,
    xlarge: 24,
    full: 9999,
  },
});

// Dark theme for the app
const darkTheme = {
  background: customTokens.color.background,
  backgroundHover: customTokens.color.backgroundHover,
  backgroundPress: customTokens.color.backgroundPress,
  backgroundFocus: customTokens.color.backgroundFocus,
  backgroundStrong: customTokens.color.backgroundStrong,
  backgroundTransparent: "transparent",

  color: customTokens.color.text,
  colorHover: customTokens.color.text,
  colorPress: customTokens.color.textMuted,
  colorFocus: customTokens.color.text,
  colorTransparent: "transparent",

  borderColor: customTokens.color.border,
  borderColorHover: customTokens.color.borderHover,
  borderColorFocus: customTokens.color.borderFocus,
  borderColorPress: customTokens.color.border,

  placeholderColor: customTokens.color.textSubtle,

  // Primary
  primary: customTokens.color.primary,
  primaryHover: customTokens.color.primaryHover,
  primaryPress: customTokens.color.primaryPress,

  // Secondary
  secondary: customTokens.color.secondary,
  secondaryHover: customTokens.color.secondaryHover,
  secondaryPress: customTokens.color.secondaryPress,

  // Surface
  surface: customTokens.color.surface,
  surfaceHover: customTokens.color.surfaceHover,
  surfacePress: customTokens.color.surfacePress,

  // Shadow
  shadowColor: "rgba(0, 0, 0, 0.5)",
  shadowColorHover: "rgba(139, 92, 246, 0.3)",
};

const config = createTamagui({
  defaultTheme: "dark",
  shouldAddPrefersColorThemes: false,
  themeClassNameOnRoot: true,
  shorthands,
  fonts: {
    heading: headingFont,
    body: bodyFont,
  },
  themes: {
    ...themes,
    dark: darkTheme,
    dark_primary: {
      ...darkTheme,
      background: customTokens.color.primary,
      backgroundHover: customTokens.color.primaryHover,
      backgroundPress: customTokens.color.primaryPress,
      color: "#ffffff",
    },
    dark_surface: {
      ...darkTheme,
      background: customTokens.color.surface,
      backgroundHover: customTokens.color.surfaceHover,
      backgroundPress: customTokens.color.surfacePress,
    },
  },
  tokens: customTokens,
  animations,
  media: createMedia({
    xs: { maxWidth: 660 },
    sm: { maxWidth: 800 },
    md: { maxWidth: 1020 },
    lg: { maxWidth: 1280 },
    xl: { maxWidth: 1420 },
    xxl: { maxWidth: 1600 },
    gtXs: { minWidth: 660 + 1 },
    gtSm: { minWidth: 800 + 1 },
    gtMd: { minWidth: 1020 + 1 },
    gtLg: { minWidth: 1280 + 1 },
    short: { maxHeight: 820 },
    tall: { minHeight: 820 },
    hoverNone: { hover: "none" },
    pointerCoarse: { pointer: "coarse" },
  }),
});

export default config;

export type AppConfig = typeof config;

declare module "tamagui" {
  interface TamaguiCustomConfig extends AppConfig {}
}
