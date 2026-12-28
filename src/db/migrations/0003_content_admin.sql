CREATE TABLE "resort_prices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"resort_id" uuid NOT NULL,
	"season" text NOT NULL,
	"lift_day_tetri" integer,
	"lift_day_visitor_tetri" integer,
	"lift_week_tetri" integer,
	"rental_day_tetri" integer,
	"instructor_hour_tetri" integer,
	"as_of" date NOT NULL,
	"source" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "webcams" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"resort_id" uuid NOT NULL,
	"name" text NOT NULL,
	"url" text NOT NULL,
	"attribution" text NOT NULL,
	"elevation_m" integer,
	"published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "webcams_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "submitted_by" jsonb;--> statement-breakpoint
ALTER TABLE "resorts" ADD COLUMN "season_state" text DEFAULT 'auto' NOT NULL;--> statement-breakpoint
ALTER TABLE "resorts" ADD COLUMN "season_note_i18n" jsonb;--> statement-breakpoint
ALTER TABLE "resorts" ADD COLUMN "details" jsonb;--> statement-breakpoint
ALTER TABLE "resort_prices" ADD CONSTRAINT "resort_prices_resort_id_resorts_id_fk" FOREIGN KEY ("resort_id") REFERENCES "public"."resorts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "webcams" ADD CONSTRAINT "webcams_resort_id_resorts_id_fk" FOREIGN KEY ("resort_id") REFERENCES "public"."resorts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "resort_prices_resort_season_idx" ON "resort_prices" USING btree ("resort_id","season");