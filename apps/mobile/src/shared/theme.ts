export const colors = {
  background: "#070709",
  backgroundRaised: "#111114",
  surface: "rgba(255, 255, 255, 0.08)",
  surfaceStrong: "rgba(255, 255, 255, 0.14)",
  surfaceSolid: "#17171B",
  text: "#FFFFFF",
  muted: "#9CA3AF",
  border: "rgba(255, 255, 255, 0.16)",
  borderStrong: "rgba(255, 255, 255, 0.28)",
  hairline: "rgba(255, 255, 255, 0.09)",
  highlight: "rgba(255, 255, 255, 0.42)",
  primary: "#FF6A00",
  primaryPressed: "#E04F00",
  primaryGlow: "rgba(255, 85, 0, 0.5)",
  red: "#FF5C5C",
  redPressed: "#E04444",
  yellow: "#FFD60A",
  yellowPressed: "#E6BF00",
  green: "#34D399",
  ink: "#FFFFFF",
  onAccent: "#1A0A00",
  white: "#FFFFFF",
  cream: "#FFFFFF",
  accentSoft: "rgba(255, 106, 0, 0.18)",
  accentText: "#FFB066",
  redSoft: "rgba(255, 92, 92, 0.18)",
  yellowSoft: "rgba(255, 214, 10, 0.16)",
  greenSoft: "rgba(52, 211, 153, 0.18)",
  navyWash: "rgba(255, 255, 255, 0.05)",
  scrim: "rgba(3, 3, 5, 0.68)"
} as const;

export const accentGradient = ["#FF8800", "#FF5500"] as const;

export const fonts = {
  display: "SpaceGrotesk_700Bold",
  displayMedium: "SpaceGrotesk_500Medium"
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48
} as const;

export const radii = {
  sm: 12,
  md: 20,
  lg: 28,
  xl: 36,
  pill: 999
} as const;

export const borders = {
  regular: 1,
  heavy: 1.5
} as const;

export const layout = {
  maxWidth: 720,
  compactWidth: 390,
  tabletWidth: 720,
  tabBarHeight: 74,
  sidebarBreakpoint: 1024,
  sidebarWidth: 88
} as const;

export const motion = {
  fast: 160,
  medium: 360,
  slow: 900
} as const;

export const springs = {
  press: { damping: 16, stiffness: 420, mass: 0.7 },
  snappy: { damping: 18, stiffness: 320, mass: 0.8 },
  morph: { damping: 15, stiffness: 190, mass: 0.9 },
  gentle: { damping: 22, stiffness: 140, mass: 1 }
} as const;

export const shadows = {
  glass: {
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.34,
    shadowRadius: 28,
    elevation: 10
  },
  glow: {
    shadowColor: "#FF6A00",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.55,
    shadowRadius: 22,
    elevation: 8
  }
} as const;
