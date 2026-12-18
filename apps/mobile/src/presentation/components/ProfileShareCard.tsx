import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import QRCode from "react-native-qrcode-svg";
import { Copy, Share2 } from "lucide-react-native";
import { AppButton } from "@/presentation/components/AppButton";
import { GlassSurface } from "@/presentation/components/GlassSurface";
import { colors, radii, shadows, spacing } from "@/shared/theme";

type ProfileShareCardProps = {
  link: string;
  onShare: () => void;
  onCopyLink: () => void;
};

export function ProfileShareCard({ link, onShare, onCopyLink }: ProfileShareCardProps) {
  return (
    <Animated.View entering={FadeInDown.delay(80).springify().damping(18)}>
      <GlassSurface radius={radii.xl} elevated style={styles.card}>
        <Text accessibilityRole="header" style={styles.title}>Partager mon profil</Text>
        <Text style={styles.help}>Ton ami ouvre ce lien ou scanne ce QR code, puis choisit de t’envoyer une demande.</Text>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel="QR code de mon profil, également disponible par le lien et le bouton Copier"
          style={styles.qr}
        >
          <QRCode value={link} size={188} quietZone={10} ecl="M" color="#050B1A" backgroundColor="#ffffff" />
        </View>
        <Text selectable numberOfLines={2} style={styles.link}>{link}</Text>
        <View style={styles.actions}>
          <AppButton title="Partager mon profil" onPress={onShare} icon={<Share2 size={18} color={colors.white} strokeWidth={2.8} />} />
          <AppButton title="Copier le lien" variant="secondary" onPress={onCopyLink} icon={<Copy size={18} color={colors.text} strokeWidth={2.6} />} />
        </View>
      </GlassSurface>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.md, alignItems: "center" },
  title: { color: colors.text, fontSize: 22, lineHeight: 28, fontWeight: "800", letterSpacing: -0.4 },
  help: { color: colors.muted, fontSize: 15, lineHeight: 21, textAlign: "center" },
  qr: { backgroundColor: "#ffffff", padding: spacing.md, borderRadius: radii.lg, ...shadows.glow },
  link: { color: colors.muted, fontSize: 13, lineHeight: 18, textAlign: "center" },
  actions: { alignSelf: "stretch", gap: spacing.sm }
});
