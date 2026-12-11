CREATE TABLE "stamp_photos" (
	"stamp_id" uuid NOT NULL,
	"image_id" uuid NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "stamp_photos_stamp_id_position_pk" PRIMARY KEY("stamp_id","position"),
	CONSTRAINT "stamp_photos_image_id_unique" UNIQUE("image_id")
);
--> statement-breakpoint
ALTER TABLE "stamps" DROP CONSTRAINT "stamps_photo_image_id_unique";--> statement-breakpoint
ALTER TABLE "stamps" DROP CONSTRAINT "stamps_photo_image_id_matches_design";--> statement-breakpoint
ALTER TABLE "stamps" DROP CONSTRAINT "stamps_photo_image_id_images_id_fk";
--> statement-breakpoint
ALTER TABLE "stamp_photos" ADD CONSTRAINT "stamp_photos_stamp_id_stamps_id_fk" FOREIGN KEY ("stamp_id") REFERENCES "public"."stamps"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stamp_photos" ADD CONSTRAINT "stamp_photos_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
INSERT INTO "stamp_photos" ("stamp_id", "image_id", "position") SELECT "id", "photo_image_id", 0 FROM "stamps" WHERE "photo_image_id" IS NOT NULL;--> statement-breakpoint
UPDATE "stamps" SET "design" = ("design" - 'photoPlacement') || jsonb_build_object('photoPlacements', CASE WHEN "photo_image_id" IS NULL THEN '[]'::jsonb ELSE jsonb_build_array("design" -> 'photoPlacement') END);--> statement-breakpoint
ALTER TABLE "stamps" DROP COLUMN "photo_image_id";