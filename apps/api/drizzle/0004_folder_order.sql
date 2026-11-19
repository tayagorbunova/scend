DROP INDEX "folder_stamps_folder_id_added_at_idx";--> statement-breakpoint
ALTER TABLE "folder_stamps" ADD COLUMN "position" integer;--> statement-breakpoint
UPDATE "folder_stamps" SET "position" = "ordered"."position" FROM (SELECT "folder_stamps"."folder_id", "folder_stamps"."stamp_id", row_number() OVER (PARTITION BY "folder_stamps"."folder_id" ORDER BY "stamps"."updated_at" DESC, "stamps"."id" DESC) AS "position" FROM "folder_stamps" INNER JOIN "stamps" ON "stamps"."id" = "folder_stamps"."stamp_id") AS "ordered" WHERE "folder_stamps"."folder_id" = "ordered"."folder_id" AND "folder_stamps"."stamp_id" = "ordered"."stamp_id";--> statement-breakpoint
ALTER TABLE "folder_stamps" ALTER COLUMN "position" SET NOT NULL;--> statement-breakpoint
CREATE INDEX "folder_stamps_folder_id_position_idx" ON "folder_stamps" USING btree ("folder_id","position");
