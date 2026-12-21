import { z } from "zod";

const isoDateTime = z.string().datetime({ offset: true });
const maxWindowMs = 24 * 60 * 60 * 1000;

export const venueReservationModeSchema = z.enum(["intent", "hold"]);
export type VenueReservationMode = z.infer<typeof venueReservationModeSchema>;

export const venueEventStatusSchema = z.enum(["draft", "published", "canceled", "closed"]);
export type VenueEventStatus = z.infer<typeof venueEventStatusSchema>;

export const venueEventVenueSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  address: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable()
});
export type VenueEventVenueDto = z.infer<typeof venueEventVenueSchema>;

export const venueEventSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string().nullable(),
  windowStart: isoDateTime,
  windowEnd: isoDateTime,
  reservationMode: venueReservationModeSchema,
  capacity: z.number().int().positive().nullable(),
  placesLeft: z.number().int().min(0).nullable(),
  maxPartySize: z.number().int().positive(),
  distanceKm: z.number().min(0).nullable(),
  venue: venueEventVenueSchema
});
export type VenueEventDto = z.infer<typeof venueEventSchema>;

export const venueEventListQuerySchema = z.object({
  latitude: z.coerce.number().finite().min(-90).max(90).optional(),
  longitude: z.coerce.number().finite().min(-180).max(180).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  offset: z.coerce.number().int().min(0).default(0)
}).refine((value) => (value.latitude === undefined) === (value.longitude === undefined), {
  message: "latitude et longitude vont ensemble",
  path: ["longitude"]
});
export type VenueEventListQuery = z.infer<typeof venueEventListQuerySchema>;

export const venueEventListSchema = z.object({
  events: z.array(venueEventSchema),
  nextOffset: z.number().int().min(0).nullable()
});
export type VenueEventListDto = z.infer<typeof venueEventListSchema>;

export const venueEventTrackRequestSchema = z.object({
  kind: z.enum(["impression", "open"])
});
export type VenueEventTrackRequest = z.infer<typeof venueEventTrackRequestSchema>;

export const invitationVenueReservationSchema = z.object({
  venueEventId: z.string().uuid(),
  title: z.string(),
  windowStart: isoDateTime,
  windowEnd: isoDateTime,
  reservationMode: venueReservationModeSchema,
  places: z.number().int().positive()
});
export type InvitationVenueReservationDto = z.infer<typeof invitationVenueReservationSchema>;

export const venueLoginRequestSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8).max(128)
});
export type VenueLoginRequest = z.infer<typeof venueLoginRequestSchema>;

export const venueEstablishmentSchema = venueEventVenueSchema.extend({
  verified: z.boolean(),
  subscriptionActive: z.boolean(),
  subscriptionEndsAt: isoDateTime.nullable()
});
export type VenueEstablishmentDto = z.infer<typeof venueEstablishmentSchema>;

export const venueSessionSchema = z.object({
  token: z.string(),
  displayName: z.string(),
  establishments: z.array(venueEstablishmentSchema)
});
export type VenueSessionDto = z.infer<typeof venueSessionSchema>;

export const venueEventInputSchema = z.object({
  establishmentId: z.string().uuid(),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(600).optional(),
  windowStart: isoDateTime,
  windowEnd: isoDateTime,
  reservationMode: venueReservationModeSchema,
  capacity: z.number().int().positive().max(100000).optional(),
  maxPartySize: z.number().int().min(1).max(100).default(10)
}).refine((value) => Date.parse(value.windowEnd) > Date.parse(value.windowStart), {
  message: "La fin doit suivre le début.", path: ["windowEnd"]
}).refine((value) => Date.parse(value.windowEnd) - Date.parse(value.windowStart) <= maxWindowMs, {
  message: "La plage ne peut pas dépasser 24 heures.", path: ["windowEnd"]
}).refine((value) => value.reservationMode !== "hold" || value.capacity !== undefined, {
  message: "Indique le nombre de places.", path: ["capacity"]
});
export type VenueEventInput = z.infer<typeof venueEventInputSchema>;

export const venueEventUpdateSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(600).nullable().optional(),
  windowStart: isoDateTime.optional(),
  windowEnd: isoDateTime.optional(),
  capacity: z.number().int().positive().max(100000).optional(),
  maxPartySize: z.number().int().min(1).max(100).optional(),
  status: z.enum(["published", "draft", "canceled"]).optional()
});
export type VenueEventUpdate = z.infer<typeof venueEventUpdateSchema>;

export const venueEventManagedSchema = z.object({
  id: z.string().uuid(),
  establishmentId: z.string().uuid(),
  title: z.string(),
  description: z.string().nullable(),
  windowStart: isoDateTime,
  windowEnd: isoDateTime,
  reservationMode: venueReservationModeSchema,
  capacity: z.number().int().positive().nullable(),
  maxPartySize: z.number().int().positive(),
  status: venueEventStatusSchema,
  groups: z.number().int().min(0),
  people: z.number().int().min(0),
  impressions: z.number().int().min(0),
  opens: z.number().int().min(0)
});
export type VenueEventManagedDto = z.infer<typeof venueEventManagedSchema>;

export const venueEventManagedListSchema = z.object({ events: z.array(venueEventManagedSchema) });
export type VenueEventManagedListDto = z.infer<typeof venueEventManagedListSchema>;

export const subscriptionWebhookSchema = z.object({
  establishmentId: z.string().uuid(),
  externalReference: z.string().min(1).max(200),
  status: z.enum(["active", "past_due", "canceled"]),
  currentPeriodEnd: isoDateTime
});
export type SubscriptionWebhook = z.infer<typeof subscriptionWebhookSchema>;
