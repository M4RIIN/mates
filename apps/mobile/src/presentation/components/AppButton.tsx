import type { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { PressableScale } from "@/presentation/components/PressableScale";
import { colors, radii, shadows, spacing } from "@/shared/theme";

type ButtonVariant = "primary" | "secondary" | "danger" | "success";

type AppButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  big?: boolean;
  icon?: ReactNode;
};

const solidGradients: Record<Exclude<ButtonVariant, "secondary">, readonly [string, string]> = {
  primary: ["#FF8800", "#FF5500"],
  danger: ["#E5484D", "#C42B31"],
  success: ["#FFE45C", "#F2B705"]
};

export function AppButton({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  big = false,
  icon
}: AppButtonProps) {
  const isDisabled = disabled || loading;
  const isGlass = variant === "secondary";
  const textColor = variant === "danger" ? colors.white : colors.onAccent;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      haptic={variant === "danger" ? "press" : "tap"}
      onPress={onPress}
      pressedScale={big ? 0.975 : 0.96}
      containerStyle={styles.pressable}
      style={[{ borderRadius: big ? radii.xl : radii.lg }, isDisabled ? styles.disabled : null, !isGlass && !isDisabled ? glowFor(variant) : null]}
    >
      <ButtonBody
        isGlass={isGlass}
        variant={variant}
        big={big}
      >
        {loading ? (
          <ActivityIndicator color={textColor} />
        ) : (
          <View style={[styles.content, big ? styles.bigContent : null]}>
            {icon}
            <Text style={[styles.title, { color: textColor }, big ? styles.bigTitle : null]}>{title}</Text>
          </View>
        )}
      </ButtonBody>
    </PressableScale>
  );
}

function glowFor(variant: ButtonVariant) {
  if (variant === "danger") {
    return { ...shadows.glow, shadowColor: colors.red };
  }
  if (variant === "success") {
    return { ...shadows.glow, shadowColor: colors.yellow, shadowOpacity: 0.35 };
  }
  return shadows.glow;
}

type ButtonBodyProps = {
  isGlass: boolean;
  variant: ButtonVariant;
  big: boolean;
  children: ReactNode;
};

function ButtonBody({ isGlass, variant, big, children }: ButtonBodyProps) {
  const sizeStyle = big ? styles.big : styles.button;

  if (isGlass) {
    return (
      <GlassSurface radius={radii.lg} interactive style={sizeStyle}>
        {children}
      </GlassSurface>
    );
  }

  return (
    <LinearGradient
      colors={solidGradients[variant as Exclude<ButtonVariant, "secondary">]}
      start={{ x: 0.1, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={[sizeStyle, styles.solid]}
    >
      <View style={styles.sheen} pointerEvents="none" />
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  pressable: {
    width: "100%"
  },
  button: {
    minHeight: 56,
    borderRadius: radii.lg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  solid: {
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: "rgba(255,255,255,0.55)"
  },
  sheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "50%",
    backgroundColor: "rgba(255,255,255,0.16)"
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    maxWidth: "100%"
  },
  bigContent: {
    flexDirection: "column",
    alignItems: "flex-start",
    width: "100%"
  },
  title: {
    fontWeight: "800",
    fontSize: 17,
    lineHeight: 22,
    textAlign: "center",
    letterSpacing: -0.2,
    flexShrink: 1,
    minWidth: 0
  },
  bigTitle: {
    fontSize: 28,
    lineHeight: 32,
    textAlign: "left",
    letterSpacing: -0.6
  },
  big: {
    width: "100%",
    minHeight: 134,
    borderRadius: radii.xl,
    alignSelf: "stretch",
    padding: spacing.lg,
    justifyContent: "flex-end"
  },
  disabled: {
    opacity: 0.42
  }
});
