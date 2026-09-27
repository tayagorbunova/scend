WITH "deleted_stamps" AS (
  DELETE FROM "stamps" WHERE "fragrance_id" IS NULL
  RETURNING "picture_image_id", ("design"->'image'->>'imageId')::uuid AS "photo_id"
)
DELETE FROM "images"
WHERE "id" IN (SELECT "picture_image_id" FROM "deleted_stamps")
  OR "id" IN (SELECT "photo_id" FROM "deleted_stamps");--> statement-breakpoint
ALTER TABLE "stamps" ALTER COLUMN "fragrance_id" SET NOT NULL;
