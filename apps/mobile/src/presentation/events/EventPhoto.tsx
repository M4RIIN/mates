import { useState } from "react";
import { Image, StyleSheet } from "react-native";
import { Initial } from "@/presentation/ui/Initial";
import { colors, radii } from "@/shared/theme";

type EventPhotoProps = { url: string | null; name: string; size: number };

export function EventPhoto({ url, name, size }: EventPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (url === null || failed) return <Initial name={name} size={size} filled />;

  return (
    <Image
      source={{ uri: url }}
      accessibilityIgnoresInvertColors
      accessible={false}
      onError={() => setFailed(true)}
      style={[styles.photo, { width: size, height: size }]}
    />
  );
}

const styles = StyleSheet.create({
  photo: { borderWidth: 2, borderColor: colors.ink, borderRadius: radii.control, backgroundColor: colors.line }
});
