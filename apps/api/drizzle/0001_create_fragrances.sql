CREATE TABLE "fragrances" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"brand_id" uuid NOT NULL,
	"name" text NOT NULL,
	"release_year" integer,
	"type" text NOT NULL,
	"pyramid" jsonb
);
--> statement-breakpoint
ALTER TABLE "fragrances" ADD CONSTRAINT "fragrances_brand_id_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "fragrances_brand_id_idx" ON "fragrances" USING btree ("brand_id");