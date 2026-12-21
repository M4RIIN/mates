CREATE TABLE "establishment_subscriptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"establishment_id" uuid NOT NULL,
	"status" text NOT NULL,
	"current_period_end" timestamp with time zone NOT NULL,
	"external_reference" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "establishment_subscriptions_status" CHECK ("establishment_subscriptions"."status" IN ('active', 'past_due', 'canceled'))
);
--> statement-breakpoint
CREATE TABLE "venue_account_establishments" (
	"account_id" uuid NOT NULL,
	"establishment_id" uuid NOT NULL,
	"verified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "venue_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"display_name" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "venue_accounts_email" CHECK ("venue_accounts"."email" = lower(btrim("venue_accounts"."email")) AND char_length("venue_accounts"."email") BETWEEN 3 AND 254)
);
--> statement-breakpoint
CREATE TABLE "venue_event_daily_stats" (
	"venue_event_id" uuid NOT NULL,
	"day" date NOT NULL,
	"impressions" integer DEFAULT 0 NOT NULL,
	"opens" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "venue_event_daily_stats_venue_event_id_day_pk" PRIMARY KEY("venue_event_id","day"),
	CONSTRAINT "venue_event_daily_stats_counts" CHECK ("venue_event_daily_stats"."impressions" >= 0 AND "venue_event_daily_stats"."opens" >= 0)
);
--> statement-breakpoint
CREATE TABLE "venue_event_reservations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"venue_event_id" uuid NOT NULL,
	"invitation_id" uuid NOT NULL,
	"places" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "venue_event_reservations_places" CHECK ("venue_event_reservations"."places" > 0)
);
--> statement-breakpoint
CREATE TABLE "venue_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"establishment_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"window_start" timestamp with time zone NOT NULL,
	"window_end" timestamp with time zone NOT NULL,
	"reservation_mode" text NOT NULL,
	"capacity" integer,
	"max_party_size" integer DEFAULT 10 NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "venue_events_title" CHECK (char_length(btrim("venue_events"."title")) BETWEEN 1 AND 120),
	CONSTRAINT "venue_events_description" CHECK ("venue_events"."description" IS NULL OR char_length("venue_events"."description") <= 600),
	CONSTRAINT "venue_events_window" CHECK ("venue_events"."window_end" > "venue_events"."window_start"),
	CONSTRAINT "venue_events_mode" CHECK ("venue_events"."reservation_mode" IN ('intent', 'hold')),
	CONSTRAINT "venue_events_status" CHECK ("venue_events"."status" IN ('draft', 'published', 'canceled', 'closed')),
	CONSTRAINT "venue_events_capacity" CHECK (("venue_events"."reservation_mode" = 'hold' AND "venue_events"."capacity" IS NOT NULL AND "venue_events"."capacity" > 0) OR ("venue_events"."reservation_mode" = 'intent' AND ("venue_events"."capacity" IS NULL OR "venue_events"."capacity" > 0))),
	CONSTRAINT "venue_events_party_size" CHECK ("venue_events"."max_party_size" BETWEEN 1 AND 100)
);
--> statement-breakpoint
ALTER TABLE "invitations" ADD COLUMN "venue_event_id" uuid;--> statement-breakpoint
ALTER TABLE "establishment_subscriptions" ADD CONSTRAINT "establishment_subscriptions_establishment_id_establishments_id_fk" FOREIGN KEY ("establishment_id") REFERENCES "public"."establishments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venue_account_establishments" ADD CONSTRAINT "venue_account_establishments_account_id_venue_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."venue_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venue_account_establishments" ADD CONSTRAINT "venue_account_establishments_establishment_id_establishments_id_fk" FOREIGN KEY ("establishment_id") REFERENCES "public"."establishments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venue_event_daily_stats" ADD CONSTRAINT "venue_event_daily_stats_venue_event_id_venue_events_id_fk" FOREIGN KEY ("venue_event_id") REFERENCES "public"."venue_events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venue_event_reservations" ADD CONSTRAINT "venue_event_reservations_venue_event_id_venue_events_id_fk" FOREIGN KEY ("venue_event_id") REFERENCES "public"."venue_events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venue_event_reservations" ADD CONSTRAINT "venue_event_reservations_invitation_id_invitations_id_fk" FOREIGN KEY ("invitation_id") REFERENCES "public"."invitations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venue_events" ADD CONSTRAINT "venue_events_establishment_id_establishments_id_fk" FOREIGN KEY ("establishment_id") REFERENCES "public"."establishments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "establishment_subscriptions_establishment_idx" ON "establishment_subscriptions" USING btree ("establishment_id");--> statement-breakpoint
CREATE UNIQUE INDEX "establishment_subscriptions_external_idx" ON "establishment_subscriptions" USING btree ("external_reference");--> statement-breakpoint
CREATE UNIQUE INDEX "venue_account_establishments_pair_idx" ON "venue_account_establishments" USING btree ("account_id","establishment_id");--> statement-breakpoint
CREATE INDEX "venue_account_establishments_establishment_idx" ON "venue_account_establishments" USING btree ("establishment_id");--> statement-breakpoint
CREATE UNIQUE INDEX "venue_accounts_email_unique_idx" ON "venue_accounts" USING btree ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "venue_event_reservations_invitation_idx" ON "venue_event_reservations" USING btree ("invitation_id");--> statement-breakpoint
CREATE INDEX "venue_event_reservations_event_idx" ON "venue_event_reservations" USING btree ("venue_event_id");--> statement-breakpoint
CREATE INDEX "venue_events_listing_idx" ON "venue_events" USING btree ("status","window_end");--> statement-breakpoint
CREATE INDEX "venue_events_establishment_idx" ON "venue_events" USING btree ("establishment_id","window_start");--> statement-breakpoint
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_venue_event_id_venue_events_id_fk" FOREIGN KEY ("venue_event_id") REFERENCES "public"."venue_events"("id") ON DELETE set null ON UPDATE no action;