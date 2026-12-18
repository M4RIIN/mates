import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "@/shared/theme";

type AvatarPalette = readonly [string, string];

const palettes: readonly AvatarPalette[] = [
  ["rgba(61,139,255,0.75)", "rgba(61,139,255,0.25)"],
  ["rgba(52,211,153,0.70)", "rgba(52,211,153,0.22)"],
  ["rgba(255,214,10,0.65)", "rgba(255,214,10,0.20)"],
  ["rgba(255,92,92,0.68)", "rgba(255,92,92,0.22)"],
  ["rgba(168,120,255,0.72)", "rgba(168,120,255,0.24)"],
  ["rgba(34,200,230,0.70)", "rgba(34,200,230,0.22)"]
];

type FriendAvatarProps = {
  name: string;
  size?: number;
};

function paletteFor(name: string) {
  const hash = [...name].reduce((total, character) => total + character.charCodeAt(0), 0);
  return palettes[hash % palettes.length] ?? palettes[0]!;
}

function initialsOf(name: string) {
  const letters = name.trim().split(/\s+/).map((word) => word.charAt(0)).join("");
  return (letters.slice(0, 2) || "?").toUpperCase();
}

export function FriendAvatar({ name, size = 48 }: FriendAvatarProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.frame, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <LinearGradient colors={paletteFor(name)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Text style={[styles.initials, { fontSize: size * 0.38 }]}>{initialsOf(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.borderStrong
  },
  initials: { color: colors.white, fontWeight: "800", letterSpacing: -0.4 }
});
