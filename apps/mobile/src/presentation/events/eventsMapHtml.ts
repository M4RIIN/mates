import type { Coordinates } from "@/domain/place/coordinates";
import { colors } from "@/shared/theme";

export type MapPin = { id: string; latitude: number; longitude: number; label: string };

export type MapMessageFromPage = { type: "select"; id: string | null };

const pinHeight = 30;
const pinTailSize = 7;
const fitPadding = 48;
const selectedZoom = 15;
const stackedPinSpacing = 52;
const clusterSize = 38;
const clusterRadius = 50;
const unclusterZoom = 17;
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
  .cluster { box-sizing: border-box; min-width: ${clusterSize}px; height: ${clusterSize}px; padding: 0 8px; display: flex; align-items: center; justify-content: center;
    background: ${colors.paperRaised}; color: ${colors.ink}; border: 3px solid ${colors.ink}; box-shadow: 0 2px 0 rgba(10, 10, 10, 0.25);
    font: 700 14px/1 ui-monospace, Menlo, monospace; cursor: pointer; }
  .here { width: 16px; height: 16px; box-sizing: border-box; border-radius: 50%; background: ${colors.paperRaised}; border: 4px solid ${colors.ink}; }
  @media (prefers-reduced-motion: reduce) { .pin { transition: none; } }
`;

const pageScript = `
  const pins = PINS;
  const here = HERE;
  const map = L.map('map', { zoomControl: false, attributionControl: false });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
  L.control.attribution({ prefix: false, position: 'topright' }).addAttribution('&copy; OpenStreetMap').addTo(map);

  const entries = new Map();
  const layer = L.layerGroup().addTo(map);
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
    const entry = entries.get(id);
    if (!entry) return;
    entry.element.classList.toggle('selected', id === selectedId);
    if (entry.marker) entry.marker.setZIndexOffset(id === selectedId ? 1000 : 0);
  }

  function select(id, announce) {
    const previous = selectedId;
    selectedId = id;
    if (previous !== null) render(previous);
    refreshPins();
    if (id !== null) {
      const entry = entries.get(id);
      if (entry) {
        render(id);
        const zoom = Math.max(map.getZoom(), ${selectedZoom});
        const lowered = map.project(L.latLng(entry.pin.latitude, entry.pin.longitude), zoom).add([0, map.getSize().y * ${recapShareOfMap} / 2]);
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
    const element = document.createElement('div');
    element.className = 'pin';
    element.textContent = pin.label;
    const spread = (rank - (placeCounts.get(placeKey(pin)) - 1) / 2) * ${stackedPinSpacing};
    entries.set(pin.id, { pin, element, spread, marker: null });
  }

  function groupNearbyPins(zoom) {
    const groups = [];
    for (const entry of entries.values()) {
      const point = map.project([entry.pin.latitude, entry.pin.longitude], zoom);
      const group = entry.pin.id === selectedId ? null : groups.find((candidate) => !candidate.pinned && candidate.center.distanceTo(point) < ${clusterRadius});
      if (group) {
        group.members.push(entry);
        const count = group.members.length;
        group.center = L.point(group.center.x + (point.x - group.center.x) / count, group.center.y + (point.y - group.center.y) / count);
      } else {
        groups.push({ members: [entry], center: point, pinned: entry.pin.id === selectedId });
      }
    }
    return groups;
  }

  function addSinglePin(entry, spread) {
    const icon = L.divIcon({ className: '', html: entry.element, iconSize: [44, ${pinHeight}], iconAnchor: [22 - spread, ${pinHeight + pinTailSize + 3}] });
    entry.marker = L.marker([entry.pin.latitude, entry.pin.longitude], { icon, keyboard: false, zIndexOffset: entry.pin.id === selectedId ? 1000 : 0 }).addTo(layer);
    entry.marker.on('click', (event) => { L.DomEvent.stopPropagation(event); select(entry.pin.id, true); });
  }

  function expandCluster(members) {
    const bounds = L.latLngBounds(members.map((entry) => [entry.pin.latitude, entry.pin.longitude]));
    const fitting = map.getBoundsZoom(bounds, false, L.point(${fitPadding * 2}, ${fitPadding * 2}));
    const zoom = Math.min(${unclusterZoom}, Math.max(fitting, map.getZoom() + 1));
    map.flyTo(bounds.getCenter(), zoom, { duration: 0.4 });
  }

  function addCluster(group) {
    const element = document.createElement('div');
    element.className = 'cluster';
    element.textContent = String(group.members.length);
    const center = map.unproject(group.center, map.getZoom());
    const icon = L.divIcon({ className: '', html: element, iconSize: [${clusterSize}, ${clusterSize}], iconAnchor: [${clusterSize / 2}, ${clusterSize / 2}] });
    const marker = L.marker(center, { icon, keyboard: false }).addTo(layer);
    marker.on('click', (event) => { L.DomEvent.stopPropagation(event); expandCluster(group.members); });
  }

  function refreshPins() {
    layer.clearLayers();
    for (const entry of entries.values()) entry.marker = null;
    const zoom = map.getZoom();
    if (zoom >= ${unclusterZoom}) {
      for (const entry of entries.values()) addSinglePin(entry, entry.spread);
    } else {
      for (const group of groupNearbyPins(zoom)) {
        if (group.members.length === 1) addSinglePin(group.members[0], 0);
        else addCluster(group);
      }
    }
    if (selectedId !== null) render(selectedId);
  }

  map.on('zoomend', refreshPins);
  refreshPins();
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
