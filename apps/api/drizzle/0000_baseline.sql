CREATE EXTENSION IF NOT EXISTS pg_trgm;--> statement-breakpoint
CREATE TYPE "public"."concentration" AS ENUM('parfum', 'eau_de_parfum', 'eau_de_toilette', 'eau_de_cologne', 'eau_fraiche', 'perfume_oil', 'body_mist', 'unknown');--> statement-breakpoint
CREATE TYPE "public"."image_kind" AS ENUM('photo', 'stamp_picture', 'diary_photo');--> statement-breakpoint
CREATE TYPE "public"."stamp_status" AS ENUM('draft', 'saved');--> statement-breakpoint
CREATE TYPE "public"."mood" AS ENUM('happy', 'calm', 'pensive', 'sad', 'energetic', 'tired', 'confident', 'romantic');--> statement-breakpoint
CREATE TYPE "public"."occasion" AS ENUM('at-home', 'casual', 'work', 'date', 'night-out', 'special-occasion', 'travel', 'sport');--> statement-breakpoint
CREATE TYPE "public"."temperature" AS ENUM('freezing', 'cold', 'cool', 'mild', 'warm', 'hot');--> statement-breakpoint
CREATE TYPE "public"."time_of_day" AS ENUM('morning', 'afternoon', 'evening', 'night');--> statement-breakpoint
CREATE TYPE "public"."weather" AS ENUM('sunny', 'cloudy', 'rainy', 'snowy', 'windy', 'foggy', 'humid');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"provider_id" text NOT NULL,
	"account_id" text NOT NULL,
	"password" text,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "brands" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid,
	"name" text NOT NULL,
	"normalized_name" text NOT NULL,
	CONSTRAINT "brands_owner_id_normalized_name_unique" UNIQUE NULLS NOT DISTINCT("owner_id","normalized_name")
);
--> statement-breakpoint
CREATE TABLE "fragrances" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid,
	"brand_id" uuid NOT NULL,
	"name" text NOT NULL,
	"normalized_name" text NOT NULL,
	"concentration" "concentration" NOT NULL,
	"search_text" text NOT NULL,
	CONSTRAINT "fragrances_owner_brand_name_concentration_unique" UNIQUE NULLS NOT DISTINCT("owner_id","brand_id","normalized_name","concentration")
);
--> statement-breakpoint
CREATE TABLE "cutout_usage" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "images" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"kind" "image_kind" NOT NULL,
	"storage_key" text NOT NULL,
	"thumbnail_storage_key" text,
	"width" integer,
	"height" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "images_storage_key_unique" UNIQUE("storage_key"),
	CONSTRAINT "images_thumbnail_storage_key_unique" UNIQUE("thumbnail_storage_key"),
	CONSTRAINT "images_thumbnail_storage_key_matches_kind" CHECK (("images"."kind" = 'stamp_picture') = ("images"."thumbnail_storage_key" is not null)),
	CONSTRAINT "images_size_matches_kind" CHECK (("images"."kind" = 'diary_photo') = ("images"."width" is not null) and ("images"."kind" = 'diary_photo') = ("images"."height" is not null))
);
--> statement-breakpoint
CREATE TABLE "diary_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"stamp_id" uuid NOT NULL,
	"text" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "diary_entry_photos" (
	"entry_id" uuid NOT NULL,
	"image_id" uuid NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "diary_entry_photos_entry_id_position_pk" PRIMARY KEY("entry_id","position"),
	CONSTRAINT "diary_entry_photos_image_id_unique" UNIQUE("image_id")
);
--> statement-breakpoint
CREATE TABLE "folder_stamps" (
	"folder_id" uuid NOT NULL,
	"stamp_id" uuid NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "folder_stamps_folder_id_stamp_id_pk" PRIMARY KEY("folder_id","stamp_id")
);
--> statement-breakpoint
CREATE TABLE "folders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"color" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stamp_photos" (
	"stamp_id" uuid NOT NULL,
	"image_id" uuid NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "stamp_photos_stamp_id_position_pk" PRIMARY KEY("stamp_id","position"),
	CONSTRAINT "stamp_photos_image_id_unique" UNIQUE("image_id")
);
--> statement-breakpoint
CREATE TABLE "stamps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"fragrance_id" uuid NOT NULL,
	"status" "stamp_status" NOT NULL,
	"design" jsonb NOT NULL,
	"picture_image_id" uuid NOT NULL,
	"position" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "stamps_picture_image_id_unique" UNIQUE("picture_image_id"),
	CONSTRAINT "stamps_user_id_fragrance_id_unique" UNIQUE("user_id","fragrance_id"),
	CONSTRAINT "stamps_position_only_when_saved" CHECK (("stamps"."status" = 'saved') = ("stamps"."position" is not null))
);
--> statement-breakpoint
CREATE TABLE "wear_stamps" (
	"wear_id" uuid NOT NULL,
	"stamp_id" uuid NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "wear_stamps_wear_id_stamp_id_pk" PRIMARY KEY("wear_id","stamp_id")
);
--> statement-breakpoint
CREATE TABLE "wears" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"worn_on" date NOT NULL,
	"occasions" "occasion"[] DEFAULT '{}' NOT NULL,
	"moods" "mood"[] DEFAULT '{}' NOT NULL,
	"weather" "weather"[] DEFAULT '{}' NOT NULL,
	"temperatures" "temperature"[] DEFAULT '{}' NOT NULL,
	"times_of_day" time_of_day[] DEFAULT '{}' NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "brands" ADD CONSTRAINT "brands_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fragrances" ADD CONSTRAINT "fragrances_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fragrances" ADD CONSTRAINT "fragrances_brand_id_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."brands"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cutout_usage" ADD CONSTRAINT "cutout_usage_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "images" ADD CONSTRAINT "images_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diary_entries" ADD CONSTRAINT "diary_entries_stamp_id_stamps_id_fk" FOREIGN KEY ("stamp_id") REFERENCES "public"."stamps"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diary_entry_photos" ADD CONSTRAINT "diary_entry_photos_entry_id_diary_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."diary_entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diary_entry_photos" ADD CONSTRAINT "diary_entry_photos_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "folder_stamps" ADD CONSTRAINT "folder_stamps_folder_id_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."folders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "folder_stamps" ADD CONSTRAINT "folder_stamps_stamp_id_stamps_id_fk" FOREIGN KEY ("stamp_id") REFERENCES "public"."stamps"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "folders" ADD CONSTRAINT "folders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stamp_photos" ADD CONSTRAINT "stamp_photos_stamp_id_stamps_id_fk" FOREIGN KEY ("stamp_id") REFERENCES "public"."stamps"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stamp_photos" ADD CONSTRAINT "stamp_photos_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stamps" ADD CONSTRAINT "stamps_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stamps" ADD CONSTRAINT "stamps_fragrance_id_fragrances_id_fk" FOREIGN KEY ("fragrance_id") REFERENCES "public"."fragrances"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stamps" ADD CONSTRAINT "stamps_picture_image_id_images_id_fk" FOREIGN KEY ("picture_image_id") REFERENCES "public"."images"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wear_stamps" ADD CONSTRAINT "wear_stamps_wear_id_wears_id_fk" FOREIGN KEY ("wear_id") REFERENCES "public"."wears"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wear_stamps" ADD CONSTRAINT "wear_stamps_stamp_id_stamps_id_fk" FOREIGN KEY ("stamp_id") REFERENCES "public"."stamps"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wears" ADD CONSTRAINT "wears_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "accounts_user_id_idx" ON "accounts" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "accounts_provider_account_idx" ON "accounts" USING btree ("provider_id","account_id");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verifications_identifier_idx" ON "verifications" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "fragrances_brand_id_idx" ON "fragrances" USING btree ("brand_id");--> statement-breakpoint
CREATE INDEX "fragrances_search_text_trgm_idx" ON "fragrances" USING gin ("search_text" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "cutout_usage_user_id_created_at_idx" ON "cutout_usage" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "diary_entries_stamp_id_created_at_idx" ON "diary_entries" USING btree ("stamp_id","created_at");--> statement-breakpoint
CREATE INDEX "folder_stamps_stamp_id_idx" ON "folder_stamps" USING btree ("stamp_id");--> statement-breakpoint
CREATE INDEX "folder_stamps_folder_id_position_idx" ON "folder_stamps" USING btree ("folder_id","position");--> statement-breakpoint
CREATE INDEX "folders_user_id_created_at_idx" ON "folders" USING btree ("user_id","created_at","id");--> statement-breakpoint
CREATE INDEX "stamps_user_id_updated_at_idx" ON "stamps" USING btree ("user_id","updated_at");--> statement-breakpoint
CREATE INDEX "stamps_user_id_position_idx" ON "stamps" USING btree ("user_id","position");--> statement-breakpoint
CREATE INDEX "stamps_fragrance_id_idx" ON "stamps" USING btree ("fragrance_id");--> statement-breakpoint
CREATE INDEX "wear_stamps_stamp_id_idx" ON "wear_stamps" USING btree ("stamp_id");--> statement-breakpoint
CREATE INDEX "wears_user_id_worn_on_created_at_idx" ON "wears" USING btree ("user_id","worn_on" DESC NULLS LAST,"created_at" DESC NULLS LAST,"id" DESC NULLS LAST);