import type { Coordinates } from "@/domain/place/coordinates";
import { colors } from "@/shared/theme";

export type MapPin = { id: string; latitude: number; longitude: number; label: string };

export type MapMessageFromPage = { type: "select"; id: string | null };

const pinHeight = 30;
const pinTailSize = 7;
const fitPadding = 48;
const selectedZoom = 15;
const stackedPinSpacing = 52;
const recapShareOfMap = 0.4;

function embeddable(value: unknown): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

const pageStyles = `
  html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: ${colors.line}; }
  .leaflet-tile-pane { filter: grayscale(1) contrast(0.85) brightness(1.08); }
  .leaflet-container { font-family: ui-monospace, Menlo, monospace; -webkit-tap-highlight-color: transparent; }
  .leaflet-control-attribution { background: ${colors.paper}; color: ${colors.inkFaint}; font-size: 9px; }
  .leaflet-control-attribution a { color: ${colors.inkFaint}; }
  .pin { position: relative; box-sizing: border-box; min-width: 44px; height: ${pinHeight}px; padding: 0 8px; display: flex; align-items: center; justify-content: center;
    background: ${colors.ink}; color: ${colors.onInk}; border: 3px solid ${colors.paperRaised}; box-shadow: 0 2px 0 rgba(10, 10, 10, 0.25);
    font: 700 12px/1 ui-monospace, Menlo, monospace; letter-spacing: 0.5px; transition: transform 120ms ease-out; cursor: pointer; }
  .pin::after { content: ""; position: absolute; left: 50%; bottom: -${pinTailSize + 3}px; margin-left: -${pinTailSize}px; border: ${pinTailSize}px solid transparent;
    border-top-color: ${colors.ink}; border-bottom-width: 0; }
  .pin.selected { background: ${colors.paperRaised}; color: ${colors.ink}; border-color: ${colors.ink}; transform: scale(1.18); }
  .pin.selected::after { border-top-color: ${colors.ink}; }
  .here { width: 16px; height: 16px; box-sizing: border-box; border-radius: 50%; background: ${colors.paperRaised}; border: 4px solid ${colors.ink}; }
  @media (prefers-reduced-motion: reduce) { .pin { transition: none; } }
`;

const pageScript = `
  const pins = PINS;
  const here = HERE;
  const map = L.map('map', { zoomControl: false, attributionControl: false });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
  L.control.attribution({ prefix: false, position: 'topright' }).addAttribution('&copy; OpenStreetMap').addTo(map);

  const markers = new Map();
  let selectedId = null;

  const points = pins.map((pin) => [pin.latitude, pin.longitude]).concat(here ? [[here.latitude, here.longitude]] : []);
  if (points.length > 1) map.fitBounds(points, { padding: [${fitPadding}, ${fitPadding}], maxZoom: 15 });
  else if (points.length === 1) map.setView(points[0], 14);
  else map.setView([46.6, 2.4], 5);

  function notifyHost(message) {
    const text = JSON.stringify(message);
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(text);
    else window.parent.postMessage(text, '*');
  }

  function render(id) {
    const entry = markers.get(id);
    if (!entry) return;
    entry.element.classList.toggle('selected', id === selectedId);
    entry.marker.setZIndexOffset(id === selectedId ? 1000 : 0);
  }

  function select(id, announce) {
    const previous = selectedId;
    selectedId = id;
    if (previous !== null) render(previous);
    if (id !== null) {
      const entry = markers.get(id);
      if (entry) {
        render(id);
        const zoom = Math.max(map.getZoom(), ${selectedZoom});
        const lowered = map.project(entry.marker.getLatLng(), zoom).add([0, map.getSize().y * ${recapShareOfMap} / 2]);
        map.flyTo(map.unproject(lowered, zoom), zoom, { duration: 0.4 });
      }
    }
    if (announce) notifyHost({ type: 'select', id });
  }

  const placeCounts = new Map();
  const placeKey = (pin) => pin.latitude + ',' + pin.longitude;
  for (const pin of pins) placeCounts.set(placeKey(pin), (placeCounts.get(placeKey(pin)) || 0) + 1);
  const placeSeen = new Map();

  for (const pin of pins) {
    const rank = placeSeen.get(placeKey(pin)) || 0;
    placeSeen.set(placeKey(pin), rank + 1);
    const shiftX = (rank - (placeCounts.get(placeKey(pin)) - 1) / 2) * ${stackedPinSpacing};
    const element = document.createElement('div');
    element.className = 'pin';
    element.textContent = pin.label;
    const icon = L.divIcon({ className: '', html: element, iconSize: [44, ${pinHeight}], iconAnchor: [22 - shiftX, ${pinHeight + pinTailSize + 3}] });
    const marker = L.marker([pin.latitude, pin.longitude], { icon, keyboard: false }).addTo(map);
    marker.on('click', (event) => { L.DomEvent.stopPropagation(event); select(pin.id, true); });
    markers.set(pin.id, { marker, element });
  }
  if (here) L.marker([here.latitude, here.longitude], { icon: L.divIcon({ className: '', html: '<div class="here"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }), interactive: false }).addTo(map);

  map.on('click', () => { if (selectedId !== null) select(null, true); });

  window.handleHost = function (message) {
    if (message && message.type === 'select') select(message.id, false);
  };
  window.addEventListener('message', (event) => {
    try { window.handleHost(JSON.parse(event.data)); } catch (error) { }
  });
`;

export function eventsMapHtml(pins: MapPin[], here: Coordinates | null): string {
  const script = pageScript.replace("PINS", () => embeddable(pins)).replace("HERE", () => embeddable(here));
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="" />
    <style>${pageStyles}</style>
  </head>
  <body>
    <div id="map"></div>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
    <script>${script}</script>
  </body>
</html>`;
}

export function pinLabel(startsAt: string): string {
  const start = new Date(startsAt);
  const minutes = start.getMinutes();
  return minutes === 0 ? `${start.getHours()}h` : `${start.getHours()}h${String(minutes).padStart(2, "0")}`;
}

export function parseMapMessage(raw: unknown): MapMessageFromPage | null {
  if (typeof raw !== "string") return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || (parsed as { type?: unknown }).type !== "select") return null;
    const id = (parsed as { id?: unknown }).id;
    return { type: "select", id: typeof id === "string" ? id : null };
  } catch {
    return null;
  }
}
