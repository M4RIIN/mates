export const colors = {
  paper: "#F1F0EB",
  paperRaised: "#FAFAF7",
  ink: "#0A0A0A",
  inkSoft: "#55554F",
  inkFaint: "#8A8A82",
  line: "#CFCDC4",
  onInk: "#F1F0EB",
  scrim: "rgba(10, 10, 10, 0.42)"
} as const;

export const snow = {
  fill: "rgba(255, 255, 255, 0.92)",
  edge: "rgba(85, 85, 79, 0.35)"
} as const;

export const fonts = {
  sans: "Inter_500Medium",
  sansSemi: "Inter_600SemiBold",
  sansBold: "Inter_700Bold",
  sansBlack: "Inter_800ExtraBold",
  mono: "IBMPlexMono_500Medium",
  monoBold: "IBMPlexMono_600SemiBold"
} as const;

export const spacing = {
  hair: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  huge: 48
} as const;

export const layout = {
  margin: 20,
  gutter: 64,
  maxWidth: 560,
  control: 56,
  tap: 48
} as const;

export const radii = { control: 4, block: 0 } as const;

export const motion = { press: 90, state: 180, spring: { damping: 20, stiffness: 320, mass: 0.8 } } as const;

export const typography = {
  time: { fontFamily: fonts.monoBold, fontSize: 76, lineHeight: 80, letterSpacing: -4 },
  timeMedium: { fontFamily: fonts.monoBold, fontSize: 40, lineHeight: 44, letterSpacing: -2 },
  timeSmall: { fontFamily: fonts.monoBold, fontSize: 22, lineHeight: 26, letterSpacing: -0.8 },
  headline: { fontFamily: fonts.sansBlack, fontSize: 34, lineHeight: 36, letterSpacing: -1.4 },
  title: { fontFamily: fonts.sansBold, fontSize: 20, lineHeight: 24, letterSpacing: -0.5 },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 22, letterSpacing: -0.1 },
  bodyStrong: { fontFamily: fonts.sansSemi, fontSize: 16, lineHeight: 22, letterSpacing: -0.1 },
  caption: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, letterSpacing: 0 },
  label: { fontFamily: fonts.monoBold, fontSize: 12, lineHeight: 16, letterSpacing: 1, textTransform: "uppercase" }
} as const;
