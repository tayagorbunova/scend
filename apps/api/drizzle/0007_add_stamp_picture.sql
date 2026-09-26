DELETE FROM "stamps";--> statement-breakpoint
ALTER TABLE "stamps" ADD COLUMN "picture_image_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "stamps" ADD CONSTRAINT "stamps_picture_image_id_images_id_fk" FOREIGN KEY ("picture_image_id") REFERENCES "public"."images"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stamps" ADD CONSTRAINT "stamps_picture_image_id_unique" UNIQUE("picture_image_id");