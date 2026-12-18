import { Platform, StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { WebView } from "react-native-webview";
import { validCoordinates } from "@/domain/place/coordinates";
import { colors } from "@/shared/theme";
import { leafletMapHtml } from "./leafletMapHtml";

const fadeHeight = 96;

type MappedPlace = {
  name: string;
  latitude: number | null | undefined;
  longitude: number | null | undefined;
};

function coordinatesOf(place: MappedPlace) {
  return validCoordinates(place.latitude == null || place.longitude == null ? null : { latitude: place.latitude, longitude: place.longitude });
}

export function placeMapBackdrop(place: MappedPlace | null | undefined, height: number) {
  if (place == null || Platform.OS === "web") return undefined;
  const center = coordinatesOf(place);
  return center === null ? undefined : <PlaceMap name={place.name} center={center} height={height} />;
}

type PlaceMapProps = { name: string; center: NonNullable<ReturnType<typeof coordinatesOf>>; height: number };

function PlaceMap({ name, center, height }: PlaceMapProps) {
  return (
    <View style={[styles.frame, { height }]} accessible accessibilityRole="image" accessibilityLabel={`Carte autour de ${name}`}>
      <View pointerEvents="none" style={styles.fill}>
        <WebView originWhitelist={["*"]} scrollEnabled={false} source={{ html: leafletMapHtml(center) }} style={styles.fill} />
      </View>
      <Svg pointerEvents="none" width="100%" height={fadeHeight} style={styles.fade}>
        <Defs>
          <LinearGradient id="mapFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.paper} stopOpacity="0" />
            <Stop offset="1" stopColor={colors.paper} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height={fadeHeight} fill="url(#mapFade)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: "100%", overflow: "hidden", backgroundColor: colors.line },
  fill: { flex: 1, backgroundColor: colors.line },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0 }
});
