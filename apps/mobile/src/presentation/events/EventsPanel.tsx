import { ChevronDown } from "lucide-react-native";
import { useEffect, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { Tap } from "@/presentation/ui/Tap";
import { colors, motion, radii, spacing } from "@/shared/theme";

const handleHeight = 44;
const nudgeDistance = 6;
const slideDuration = 320;

type EventsPanelProps = {
  containerHeight: number;
  collapsedTop: number;
  expanded: boolean;
  onToggle: () => void;
  children: ReactNode;
};

export function EventsPanel({ containerHeight, collapsedTop, expanded, onToggle, children }: EventsPanelProps) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(expanded ? 1 : 0);
  const nudge = useSharedValue(0);

  useEffect(() => {
    progress.value = reduceMotion ? (expanded ? 1 : 0) : withTiming(expanded ? 1 : 0, { duration: slideDuration });
  }, [expanded, progress, reduceMotion]);

  function press() {
    const towardsTravel = expanded ? nudgeDistance : -nudgeDistance;
    if (!reduceMotion) nudge.value = withSequence(withTiming(towardsTravel, { duration: 90 }), withSpring(0, motion.spring));
    onToggle();
  }

  const panelStyle = useAnimatedStyle(() => ({ top: interpolate(progress.value, [0, 1], [collapsedTop, 0]) }));
  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: nudge.value }, { rotate: `${interpolate(progress.value, [0, 1], [180, 0])}deg` }]
  }));

  return (
    <Animated.View style={[styles.panel, { height: containerHeight }, panelStyle]}>
      <View style={styles.handleRow}>
        <Tap
          accessibilityRole="button"
          accessibilityLabel={expanded ? "Réduire la liste des événements" : "Agrandir la liste des événements"}
          accessibilityState={{ expanded }}
          onPress={press}
        >
          {(pressed) => (
            <View style={[styles.handle, pressed && styles.handlePressed]}>
              <Animated.View style={arrowStyle}><ChevronDown size={22} color={pressed ? colors.onInk : colors.ink} strokeWidth={2.8} /></Animated.View>
            </View>
          )}
        </Tap>
      </View>
      <View style={styles.body}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: { position: "absolute", left: 0, right: 0, backgroundColor: colors.paper, borderTopWidth: 2, borderTopColor: colors.ink },
  handleRow: { height: handleHeight, alignItems: "center", justifyContent: "center" },
  handle: { width: 72, height: 32, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: colors.ink, borderRadius: radii.control, backgroundColor: colors.paper },
  handlePressed: { backgroundColor: colors.ink },
  body: { flex: 1, paddingBottom: spacing.xxl }
});
