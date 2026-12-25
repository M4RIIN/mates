CREATE TABLE IF NOT EXISTS "stored_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"content_type" text NOT NULL,
	"data" bytea NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "stored_photos_type" CHECK ("stored_photos"."content_type" IN ('image/jpeg', 'image/png', 'image/webp')),
	CONSTRAINT "stored_photos_size" CHECK (octet_length("stored_photos"."data") <= 4194304)
);
--> statement-breakpoint
ALTER TABLE "establishment_events" ADD COLUMN "photo_url" text;--> statement-breakpoint
ALTER TABLE "establishment_events" ADD COLUMN "capacity" integer;--> statement-breakpoint
ALTER TABLE "establishment_events" ADD CONSTRAINT "establishment_events_capacity" CHECK ("establishment_events"."capacity" IS NULL OR "establishment_events"."capacity" BETWEEN 1 AND 5000);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "event_reservations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"code" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"checked_in_at" timestamp with time zone,
	"checked_in_by" uuid
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "establishment_staff" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"establishment_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "event_reservations" ADD CONSTRAINT "event_reservations_event_id_establishment_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."establishment_events"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "event_reservations" ADD CONSTRAINT "event_reservations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "event_reservations" ADD CONSTRAINT "event_reservations_checked_in_by_users_id_fk" FOREIGN KEY ("checked_in_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "establishment_staff" ADD CONSTRAINT "establishment_staff_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "establishment_staff" ADD CONSTRAINT "establishment_staff_establishment_id_establishments_id_fk" FOREIGN KEY ("establishment_id") REFERENCES "public"."establishments"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "event_reservations_event_user_unique_idx" ON "event_reservations" USING btree ("event_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "event_reservations_code_unique_idx" ON "event_reservations" USING btree ("code");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "establishment_staff_establishment_idx" ON "establishment_staff" USING btree ("establishment_id");
