const earthRadiusKm = 6371;
const kmPerLatitudeDegree = 111.32;

type Point = { latitude: number; longitude: number };

export type BoundingBox = {
  minLatitude: number;
  maxLatitude: number;
  minLongitude: number;
  maxLongitude: number;
};

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function distanceKm(from: Point, to: Point): number {
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(longitudeDelta / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.min(1, Math.sqrt(haversine)));
}

export function boundingBoxOf(center: Point & { radiusKm: number }): BoundingBox {
  const latitudeSpan = center.radiusKm / kmPerLatitudeDegree;
  const longitudeSpan = center.radiusKm / (kmPerLatitudeDegree * Math.max(0.01, Math.cos(toRadians(center.latitude))));
  return {
    minLatitude: center.latitude - latitudeSpan,
    maxLatitude: center.latitude + latitudeSpan,
    minLongitude: center.longitude - longitudeSpan,
    maxLongitude: center.longitude + longitudeSpan
  };
}
