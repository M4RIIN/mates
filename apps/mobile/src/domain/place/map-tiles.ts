import type { Coordinates } from "./coordinates";

export const tileSize = 256;

export type MapTile = { key: string; x: number; y: number; zoom: number; left: number; top: number };

type Viewport = { width: number; height: number };

function worldPixel({ latitude, longitude }: Coordinates, zoom: number) {
  const worldSize = tileSize * 2 ** zoom;
  const sine = Math.sin((latitude * Math.PI) / 180);
  return {
    x: ((longitude + 180) / 360) * worldSize,
    y: (0.5 - Math.log((1 + sine) / (1 - sine)) / (4 * Math.PI)) * worldSize
  };
}

function range(first: number, last: number): number[] {
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}

export function tilesAround(center: Coordinates, zoom: number, viewport: Viewport): MapTile[] {
  const tilesPerSide = 2 ** zoom;
  const origin = worldPixel(center, zoom);
  const left = origin.x - viewport.width / 2;
  const top = origin.y - viewport.height / 2;
  const columns = range(Math.floor(left / tileSize), Math.floor((left + viewport.width) / tileSize));
  const rows = range(Math.floor(top / tileSize), Math.floor((top + viewport.height) / tileSize))
    .filter((row) => row >= 0 && row < tilesPerSide);

  return rows.flatMap((row) => columns.map((column) => {
    const x = ((column % tilesPerSide) + tilesPerSide) % tilesPerSide;
    return { key: `${zoom}-${x}-${row}-${column}`, x, y: row, zoom, left: column * tileSize - left, top: row * tileSize - top };
  }));
}
