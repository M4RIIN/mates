import type { Coordinates } from "@/domain/place/coordinates";
import { colors } from "@/shared/theme";

const zoom = 15;
const pinSize = 18;

export function leafletMapHtml({ latitude, longitude }: Coordinates): string {
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="" />
    <style>
      html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: ${colors.line}; }
      .leaflet-tile-pane { filter: grayscale(1) contrast(0.85) brightness(1.08); }
      .leaflet-container { font-family: ui-monospace, Menlo, monospace; }
      .leaflet-control-attribution { background: ${colors.paper}; color: ${colors.inkFaint}; font-size: 9px; }
      .leaflet-control-attribution a { color: ${colors.inkFaint}; }
      .pin { width: ${pinSize}px; height: ${pinSize}px; box-sizing: border-box; background: ${colors.ink}; border: 3px solid ${colors.paperRaised}; }
    </style>
  </head>
  <body>
    <div id="map"></div>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
    <script>
      const map = L.map('map', { zoomControl: false, attributionControl: false, dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false })
        .setView([${latitude}, ${longitude}], ${zoom});
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
      L.control.attribution({ prefix: false, position: 'topright' }).addAttribution('&copy; OpenStreetMap').addTo(map);
      L.marker([${latitude}, ${longitude}], { icon: L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [${pinSize}, ${pinSize}], iconAnchor: [${pinSize / 2}, ${pinSize / 2}] }) }).addTo(map);
    </script>
  </body>
</html>`;
}
