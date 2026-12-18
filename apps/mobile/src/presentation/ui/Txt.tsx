import { useEffect, useState } from "react";
import { StyleSheet, Text, type TextLayoutEvent, type TextProps, type TextStyle } from "react-native";
import { colors, typography } from "@/shared/theme";

export type TxtVariant = keyof typeof typography;
type Tone = "ink" | "soft" | "faint" | "inverse";

const toneColors: Record<Tone, string> = {
  ink: colors.ink,
  soft: colors.inkSoft,
  faint: colors.inkFaint,
  inverse: colors.onInk
};

const shrinkStep = 0.92;
const smallestScale = 0.6;

const wholeWordStyle = { overflowWrap: "normal", wordBreak: "normal" } as unknown as TextStyle;

type TxtProps = TextProps & { variant?: TxtVariant; tone?: Tone };

function plainText(children: TextProps["children"]): string | null {
  const parts = Array.isArray(children) ? children : [children];
  return parts.every((part) => typeof part === "string" || typeof part === "number") ? parts.join("") : null;
}

function splitsAWord(source: string, lineTexts: string[]): boolean {
  if (lineTexts.join("") !== source) return false;
  let offset = 0;
  return lineTexts.slice(0, -1).some((lineText) => {
    offset += lineText.length;
    return /\S/.test(source.charAt(offset - 1)) && /\S/.test(source.charAt(offset));
  });
}

function scaled(style: TextStyle, scale: number): TextStyle {
  if (scale === 1 || style.fontSize === undefined) return {};
  return {
    fontSize: style.fontSize * scale,
    ...(style.lineHeight === undefined ? {} : { lineHeight: style.lineHeight * scale })
  };
}

export function Txt({ variant = "body", tone = "ink", style, children, onTextLayout, ...rest }: TxtProps) {
  const [scale, setScale] = useState(1);
  const source = plainText(children);
  const baseStyle = StyleSheet.flatten([typography[variant], style]) as TextStyle;

  useEffect(() => { setScale(1); }, [source]);

  function keepWordsWhole(event: TextLayoutEvent) {
    onTextLayout?.(event);
    const lineTexts = event.nativeEvent.lines.map((line) => line.text);
    if (source !== null && scale > smallestScale && splitsAWord(source, lineTexts)) setScale(scale * shrinkStep);
  }

  return (
    <Text
      {...rest}
      textBreakStrategy="simple"
      android_hyphenationFrequency="none"
      lineBreakStrategyIOS="none"
      onTextLayout={keepWordsWhole}
      style={[typography[variant], { color: toneColors[tone] }, wholeWordStyle, style, scaled(baseStyle, scale)]}
    >
      {children}
    </Text>
  );
}
