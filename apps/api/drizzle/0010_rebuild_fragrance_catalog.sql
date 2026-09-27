DELETE FROM "fragrances";--> statement-breakpoint
DELETE FROM "brands";--> statement-breakpoint
CREATE EXTENSION IF NOT EXISTS pg_trgm;--> statement-breakpoint
CREATE TYPE "public"."fragrance_concentration" AS ENUM('parfum', 'eau_de_parfum', 'eau_de_toilette', 'eau_de_cologne', 'eau_fraiche', 'perfume_oil', 'body_mist', 'unknown');--> statement-breakpoint
ALTER TABLE "brands" ADD COLUMN "owner_id" uuid;--> statement-breakpoint
ALTER TABLE "brands" ADD COLUMN "normalized_name" text NOT NULL;--> statement-breakpoint
ALTER TABLE "fragrances" ADD COLUMN "owner_id" uuid;--> statement-breakpoint
ALTER TABLE "fragrances" ADD COLUMN "normalized_name" text NOT NULL;--> statement-breakpoint
ALTER TABLE "fragrances" ADD COLUMN "concentration" "fragrance_concentration" NOT NULL;--> statement-breakpoint
ALTER TABLE "fragrances" ADD COLUMN "search_text" text NOT NULL;--> statement-breakpoint
ALTER TABLE "fragrances" ADD COLUMN "notes" jsonb;--> statement-breakpoint
ALTER TABLE "fragrances" ADD COLUMN "source_url" text;--> statement-breakpoint
ALTER TABLE "fragrances" ADD COLUMN "checked_on" date;--> statement-breakpoint
ALTER TABLE "brands" ADD CONSTRAINT "brands_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fragrances" ADD CONSTRAINT "fragrances_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "fragrances_search_text_trgm_idx" ON "fragrances" USING gin ("search_text" gin_trgm_ops);--> statement-breakpoint
ALTER TABLE "fragrances" DROP COLUMN "release_year";--> statement-breakpoint
ALTER TABLE "fragrances" DROP COLUMN "type";--> statement-breakpoint
ALTER TABLE "brands" ADD CONSTRAINT "brands_owner_id_normalized_name_unique" UNIQUE NULLS NOT DISTINCT("owner_id","normalized_name");--> statement-breakpoint
ALTER TABLE "fragrances" ADD CONSTRAINT "fragrances_owner_brand_name_concentration_unique" UNIQUE NULLS NOT DISTINCT("owner_id","brand_id","normalized_name","concentration");--> statement-breakpoint
ALTER TABLE "fragrances" ADD CONSTRAINT "fragrances_private_unchecked" CHECK ("fragrances"."owner_id" is null or ("fragrances"."notes" is null and "fragrances"."source_url" is null and "fragrances"."checked_on" is null));--> statement-breakpoint
ALTER TABLE "fragrances" ADD CONSTRAINT "fragrances_source_url_matches_checked_on" CHECK (("fragrances"."source_url" is null) = ("fragrances"."checked_on" is null));