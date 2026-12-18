import { useEffect, useState } from "react";
import { AccessibilityInfo, Platform } from "react-native";

export function useScreenReader(): boolean {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let mounted = true;
    if (Platform.OS !== "web") {
      void AccessibilityInfo.isScreenReaderEnabled().then((value) => {
        if (mounted) setEnabled(value);
      });
    }
    const subscription = AccessibilityInfo.addEventListener("screenReaderChanged", setEnabled);
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return enabled;
}
