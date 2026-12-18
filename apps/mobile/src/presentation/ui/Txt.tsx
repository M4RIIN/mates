import { Text, type TextProps } from "react-native";
import { colors, typography } from "@/shared/theme";

export type TxtVariant = keyof typeof typography;
type Tone = "ink" | "soft" | "faint" | "inverse";

const toneColors: Record<Tone, string> = {
  ink: colors.ink,
  soft: colors.inkSoft,
  faint: colors.inkFaint,
  inverse: colors.onInk
};

type TxtProps = TextProps & { variant?: TxtVariant; tone?: Tone };

export function Txt({ variant = "body", tone = "ink", style, ...rest }: TxtProps) {
  return <Text {...rest} style={[typography[variant], { color: toneColors[tone] }, style]} />;
}
