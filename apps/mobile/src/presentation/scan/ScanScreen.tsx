import { CameraView, useCameraPermissions } from "expo-camera";
import { useRef } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { describeCheckIn } from "@/domain/event/check-in-outcome";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { useCheckInTicket, useStaffProfile } from "@/presentation/hooks/useStaff";
import { Button } from "@/presentation/ui/Button";
import { Notice } from "@/presentation/ui/Notice";
import { Screen } from "@/presentation/ui/Screen";
import { Txt } from "@/presentation/ui/Txt";
import { colors, radii, spacing } from "@/shared/theme";

export function ScanScreen() {
  const staff = useStaffProfile();
  const [permission, requestPermission] = useCameraPermissions();
  const checkIn = useCheckInTicket();
  const busy = useRef(false);

  function onScanned(code: string) {
    if (busy.current) return;
    busy.current = true;
    checkIn.mutate(code);
  }

  function scanNext() {
    checkIn.reset();
    busy.current = false;
  }

  if (staff.isPending || permission === null) return <Screen back label="Accueil"><ActivityIndicator color={colors.ink} /></Screen>;
  if (staff.data?.staff == null) return <Screen back label="Accueil"><Txt variant="body" tone="soft">Ce compte n’est pas rattaché à un établissement.</Txt></Screen>;

  const establishmentName = staff.data.staff.establishmentName;

  if (!permission.granted) {
    return (
      <Screen back label="Accueil">
        <Txt variant="headline" accessibilityRole="header">{establishmentName}</Txt>
        <Txt variant="body">La caméra sert uniquement à lire les QR codes des places.</Txt>
        <Button label="Autoriser la caméra" onPress={() => { void requestPermission(); }} />
      </Screen>
    );
  }

  const verdict = checkIn.data === undefined ? null : describeCheckIn(checkIn.data);

  return (
    <Screen back label="Accueil" fixed>
      <View style={styles.body}>
        <Txt variant="headline" accessibilityRole="header">{establishmentName}</Txt>
        {verdict === null && !checkIn.isError ? (
          <View style={styles.camera} accessibilityLabel="Caméra de lecture des QR codes">
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
              onBarcodeScanned={checkIn.isPending ? undefined : ({ data }) => onScanned(data)}
            />
          </View>
        ) : null}
        {checkIn.isPending ? <Txt variant="bodyStrong" accessibilityLiveRegion="polite">Vérification…</Txt> : null}
        {verdict !== null ? (
          <View accessibilityLiveRegion="polite" style={[styles.verdict, verdict.accepted ? styles.accepted : styles.refused]}>
            <Txt variant="title" tone={verdict.accepted ? "inverse" : "ink"}>{verdict.accepted ? `✓ ${verdict.title}` : `✕ ${verdict.title}`}</Txt>
            <Txt variant="body" tone={verdict.accepted ? "inverse" : "ink"}>{verdict.detail}</Txt>
          </View>
        ) : null}
        {checkIn.isError ? <Notice text={getErrorMessage(checkIn.error)} /> : null}
        {verdict !== null || checkIn.isError ? <Button label="Scanner suivant" onPress={scanNext} /> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, gap: spacing.md, padding: spacing.md },
  camera: { flex: 1, minHeight: 260, overflow: "hidden", borderWidth: 2, borderColor: colors.ink, borderRadius: radii.control, backgroundColor: colors.ink },
  verdict: { gap: spacing.xs, padding: spacing.md, borderWidth: 2, borderColor: colors.ink, borderRadius: radii.control },
  accepted: { backgroundColor: colors.ink },
  refused: { backgroundColor: colors.paperRaised }
});
