import { ScrollView, StyleSheet } from "react-native";
import { SelectableChip } from "@/presentation/components/SelectableChip";
import type { QuickTime } from "@/domain/invitation/quick-times";
import { spacing } from "@/shared/theme";

type QuickTimeChipsProps = {
  options: QuickTime[];
  selectedLabel: string | null;
  onSelect: (option: QuickTime) => void;
};

export function QuickTimeChips({ options, selectedLabel, onSelect }: QuickTimeChipsProps) {
  if (options.length === 0) return null;

  return (
    <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {options.map((option) => (
        <SelectableChip
          key={option.label}
          label={option.label}
          accessibilityLabel={`${option.label}, ${option.hour}:${option.minute}`}
          selected={option.label === selectedLabel}
          onPress={() => onSelect(option)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.xs, paddingVertical: spacing.xxs }
});
