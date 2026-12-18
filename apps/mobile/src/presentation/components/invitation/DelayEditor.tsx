import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOut, LinearTransition } from "react-native-reanimated";
import { advanceRequestMaxLength } from "@mates/shared";
import { AppButton } from "@/presentation/components/AppButton";
import { PressableScale } from "@/presentation/components/PressableScale";
import { TextField } from "@/presentation/components/TextField";
import { colors, radii, spacing } from "@/shared/theme";
import { GlassPanel } from "./GlassPanel";

const quickDelays = [5, 10, 15, 30] as const;

type DelayEditorProps = {
  delayText: string;
  advanceRequestText: string;
  sending: boolean;
  onDelayTextChange: (value: string) => void;
  onAdvanceRequestChange: (value: string) => void;
  onSave: () => void;
};

export function DelayEditor({ delayText, advanceRequestText, sending, onDelayTextChange, onAdvanceRequestChange, onSave }: DelayEditorProps) {
  return (
    <Animated.View entering={FadeInDown.springify().damping(18)} exiting={FadeOut.duration(140)} layout={LinearTransition.springify().damping(20)}>
      <GlassPanel tone="warm">
        <Text accessibilityRole="header" style={styles.title}>Combien de minutes de retard ?</Text>
        <View style={styles.chips}>
          {quickDelays.map((minutes) => {
            const selected = delayText === String(minutes);
            return (
              <PressableScale
                key={minutes}
                accessibilityRole="button"
                accessibilityLabel={`${minutes} minutes`}
                accessibilityState={{ selected, disabled: sending }}
                disabled={sending}
                haptic="selection"
                pressedScale={0.92}
                containerStyle={styles.chipContainer}
                style={[styles.chip, selected ? styles.chipSelected : null]}
                onPress={() => onDelayTextChange(String(minutes))}
              >
                <Text style={[styles.chipText, selected ? styles.chipTextSelected : null]}>{minutes} min</Text>
              </PressableScale>
            );
          })}
        </View>
        <TextField label="Retard en minutes" accessibilityLabel="Retard en minutes" value={delayText} onChangeText={onDelayTextChange} keyboardType="number-pad" editable={!sending} />
        <Text style={styles.copy}>0 minute pour retirer le retard et la demande associée.</Text>
        {Number(delayText) > 0 ? (
          <Animated.View entering={FadeInDown.duration(240)} style={styles.request}>
            <TextField
              label="Quelque chose à te prendre ? (facultatif)"
              accessibilityLabel="Demande à l’organisateur"
              value={advanceRequestText}
              onChangeText={onAdvanceRequestChange}
              editable={!sending}
              multiline
              maxLength={advanceRequestMaxLength}
              autoCapitalize="sentences"
              style={styles.requestInput}
              placeholder="Ex. Prends-moi une bière et un plateau de charcuterie."
            />
            <Text style={styles.copy}>L’organisateur recevra une notification pour ta nouvelle demande. {advanceRequestText.length}/{advanceRequestMaxLength}</Text>
          </Animated.View>
        ) : null}
        <AppButton title="Enregistrer mon retard" onPress={onSave} loading={sending} />
      </GlassPanel>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 18, lineHeight: 23, fontWeight: "800", letterSpacing: -0.3 },
  chips: { flexDirection: "row", gap: spacing.xs },
  chipContainer: { flex: 1 },
  chip: { minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: radii.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipSelected: { backgroundColor: colors.yellow, borderColor: colors.yellow },
  chipText: { color: colors.text, fontSize: 14, fontWeight: "800" },
  chipTextSelected: { color: colors.onAccent },
  request: { gap: spacing.xs },
  requestInput: { minHeight: 96, paddingVertical: spacing.sm, textAlignVertical: "top" },
  copy: { color: colors.muted, fontSize: 14, lineHeight: 20, fontWeight: "500" }
});
