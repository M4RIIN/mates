ALTER TABLE "establishments" ADD COLUMN "photo_url" text;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "establishment_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"establishment_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "establishment_events_title" CHECK (char_length(btrim("establishment_events"."title")) BETWEEN 1 AND 120),
	CONSTRAINT "establishment_events_description" CHECK (char_length("establishment_events"."description") <= 600),
	CONSTRAINT "establishment_events_slot" CHECK ("establishment_events"."ends_at" > "establishment_events"."starts_at")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "establishment_events" ADD CONSTRAINT "establishment_events_establishment_id_establishments_id_fk" FOREIGN KEY ("establishment_id") REFERENCES "public"."establishments"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "establishment_events_ends_idx" ON "establishment_events" USING btree ("ends_at");
