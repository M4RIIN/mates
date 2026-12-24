import { useEffect, useMemo, useRef, type ComponentRef } from "react";
import { StyleSheet, View } from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import { colors } from "@/shared/theme";
import { eventsMapHtml, parseMapMessage } from "./eventsMapHtml";
import type { EventsMapProps } from "./eventsMapProps";

export function EventsMap({ pins, here, selectedId, onSelect }: EventsMapProps) {
  const webView = useRef<ComponentRef<typeof WebView>>(null);
  const html = useMemo(() => eventsMapHtml(pins, here), [pins, here]);

  useEffect(() => {
    webView.current?.injectJavaScript(`window.handleHost(${JSON.stringify({ type: "select", id: selectedId })}); true;`);
  }, [selectedId]);

  function receive(event: WebViewMessageEvent) {
    const message = parseMapMessage(event.nativeEvent.data);
    if (message !== null) onSelect(message.id);
  }

  return (
    <View style={styles.fill} accessible accessibilityRole="image" accessibilityLabel="Carte des événements proches">
      <WebView ref={webView} originWhitelist={["*"]} source={{ html }} onMessage={receive} style={styles.fill} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.line }
});
