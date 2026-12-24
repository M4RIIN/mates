CREATE TABLE IF NOT EXISTS "backoffice_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"login" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"business_name" text,
	"address" text,
	"latitude" double precision,
	"longitude" double precision,
	"photo_url" text,
	"establishment_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reviewed_at" timestamp with time zone,
	CONSTRAINT "backoffice_accounts_role" CHECK ("backoffice_accounts"."role" IN ('admin', 'establishment')),
	CONSTRAINT "backoffice_accounts_status" CHECK ("backoffice_accounts"."status" IN ('pending', 'approved', 'rejected')),
	CONSTRAINT "backoffice_accounts_admin_approved" CHECK ("backoffice_accounts"."role" <> 'admin' OR "backoffice_accounts"."status" = 'approved'),
	CONSTRAINT "backoffice_accounts_establishment_profile" CHECK ("backoffice_accounts"."role" <> 'establishment' OR ("backoffice_accounts"."business_name" IS NOT NULL AND "backoffice_accounts"."address" IS NOT NULL AND "backoffice_accounts"."latitude" IS NOT NULL AND "backoffice_accounts"."longitude" IS NOT NULL))
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "backoffice_accounts" ADD CONSTRAINT "backoffice_accounts_establishment_id_establishments_id_fk" FOREIGN KEY ("establishment_id") REFERENCES "public"."establishments"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "backoffice_accounts_login_unique_idx" ON "backoffice_accounts" USING btree (lower("login"));--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "backoffice_accounts_status_idx" ON "backoffice_accounts" USING btree ("role","status");
