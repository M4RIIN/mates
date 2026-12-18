export const colors = {
  background: "#050B1A",
  backgroundRaised: "#0B1630",
  surface: "rgba(255, 255, 255, 0.08)",
  surfaceStrong: "rgba(255, 255, 255, 0.14)",
  surfaceSolid: "#101B35",
  text: "#F4F7FF",
  muted: "rgba(226, 234, 255, 0.64)",
  border: "rgba(255, 255, 255, 0.16)",
  borderStrong: "rgba(255, 255, 255, 0.28)",
  hairline: "rgba(255, 255, 255, 0.09)",
  highlight: "rgba(255, 255, 255, 0.42)",
  primary: "#3D8BFF",
  primaryPressed: "#2A6FE0",
  primaryGlow: "rgba(61, 139, 255, 0.45)",
  red: "#FF5C5C",
  redPressed: "#E04444",
  yellow: "#FFD60A",
  yellowPressed: "#E6BF00",
  green: "#34D399",
  ink: "#F4F7FF",
  onAccent: "#04101F",
  white: "#FFFFFF",
  cream: "#F4F7FF",
  blueSoft: "rgba(61, 139, 255, 0.20)",
  redSoft: "rgba(255, 92, 92, 0.18)",
  yellowSoft: "rgba(255, 214, 10, 0.16)",
  greenSoft: "rgba(52, 211, 153, 0.18)",
  navyWash: "rgba(255, 255, 255, 0.05)",
  scrim: "rgba(2, 6, 16, 0.62)"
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
  tabBarHeight: 74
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
    shadowColor: "#3D8BFF",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.55,
    shadowRadius: 22,
    elevation: 8
  }
} as const;
