import { useState } from "react";
import { Image, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { validCoordinates } from "@/domain/place/coordinates";
import { tilesAround, tileSize } from "@/domain/place/map-tiles";
import { Txt } from "@/presentation/ui/Txt";
import { colors, spacing } from "@/shared/theme";

const zoom = 15;
const pinSize = 18;
const fadeHeight = 96;
const tileServers = ["a", "b", "c", "d"];

type MappedPlace = {
  name: string;
  latitude: number | null | undefined;
  longitude: number | null | undefined;
};

type PlaceMapProps = { place: MappedPlace; height: number };

function coordinatesOf(place: MappedPlace) {
  return validCoordinates(place.latitude == null || place.longitude == null ? null : { latitude: place.latitude, longitude: place.longitude });
}

export function placeMapBackdrop(place: MappedPlace | null | undefined, height: number) {
  return place != null && coordinatesOf(place) !== null ? <PlaceMap place={place} height={height} /> : undefined;
}

function tileUri(x: number, y: number, tileZoom: number) {
  const server = tileServers[(x + y) % tileServers.length];
  return `https://${server}.basemaps.cartocdn.com/light_nolabels/${tileZoom}/${x}/${y}@2x.png`;
}

function PlaceMap({ place, height }: PlaceMapProps) {
  const [width, setWidth] = useState(0);
  const center = coordinatesOf(place);

  if (center === null) return null;

  function measure(event: LayoutChangeEvent) {
    setWidth(Math.round(event.nativeEvent.layout.width));
  }

  const tiles = width === 0 ? [] : tilesAround(center, zoom, { width, height });

  return (
    <View
      style={[styles.frame, { height }]}
      onLayout={measure}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Carte autour de ${place.name}`}
    >
      {tiles.map((tile) => (
        <Image
          key={tile.key}
          source={{ uri: tileUri(tile.x, tile.y, tile.zoom) }}
          style={[styles.tile, { left: tile.left, top: tile.top }]}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      ))}
      <View pointerEvents="none" style={styles.pin}>
        <View style={styles.pinCore} />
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
      <Txt variant="caption" tone="faint" style={styles.credit}>© OpenStreetMap · CARTO</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: "100%", overflow: "hidden", backgroundColor: colors.line },
  tile: { position: "absolute", width: tileSize, height: tileSize, opacity: 0.92 },
  pin: {
    position: "absolute",
    left: "50%",
    top: "50%",
    width: pinSize,
    height: pinSize,
    marginLeft: -pinSize / 2,
    marginTop: -pinSize / 2,
    backgroundColor: colors.ink,
    borderWidth: 3,
    borderColor: colors.paperRaised,
    alignItems: "center",
    justifyContent: "center"
  },
  pinCore: { width: 4, height: 4, backgroundColor: colors.paperRaised },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0 },
  credit: { position: "absolute", top: spacing.sm, right: spacing.md, fontSize: 10, lineHeight: 12 }
});
