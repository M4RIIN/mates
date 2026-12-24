import type { Coordinates } from "@/domain/place/coordinates";
import type { MapPin } from "./eventsMapHtml";

export type EventsMapProps = {
  pins: MapPin[];
  here: Coordinates | null;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
};
