import { createElement, useEffect, useMemo, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { colors } from "@/shared/theme";
import { eventsMapHtml, parseMapMessage } from "./eventsMapHtml";
import type { EventsMapProps } from "./eventsMapProps";

export function EventsMap({ pins, here, selectedId, onSelect }: EventsMapProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const html = useMemo(() => eventsMapHtml(pins, here), [pins, here]);

  useEffect(() => {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ type: "select", id: selectedId }), "*");
  }, [selectedId]);

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow) return;
      const message = parseMapMessage(event.data);
      if (message !== null) onSelect(message.id);
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [onSelect]);

  return (
    <View style={styles.fill}>
      {createElement("iframe", { ref: frame, srcDoc: html, title: "Carte des événements proches", style: { border: 0, width: "100%", height: "100%" } })}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.line }
});
