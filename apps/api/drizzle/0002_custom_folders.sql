CREATE TABLE "folder_stamps" (
	"folder_id" uuid NOT NULL,
	"stamp_id" uuid NOT NULL,
	"added_at" timestamp with time zone DEFAULT now() NOT NULL,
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
ALTER TABLE "folder_stamps" ADD CONSTRAINT "folder_stamps_folder_id_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."folders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "folder_stamps" ADD CONSTRAINT "folder_stamps_stamp_id_stamps_id_fk" FOREIGN KEY ("stamp_id") REFERENCES "public"."stamps"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "folders" ADD CONSTRAINT "folders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "folder_stamps_stamp_id_idx" ON "folder_stamps" USING btree ("stamp_id");--> statement-breakpoint
CREATE INDEX "folder_stamps_folder_id_added_at_idx" ON "folder_stamps" USING btree ("folder_id","added_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "folders_user_id_created_at_idx" ON "folders" USING btree ("user_id","created_at","id");