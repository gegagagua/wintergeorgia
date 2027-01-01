-- Transfers are sold in US dollars from 2027-01-01. Rate: National Bank of Georgia, 1 USD = 2.5837 GEL, whole dollars.
-- Old bookings keep the amount and the currency they were made in.
ALTER TABLE "route_prices" RENAME COLUMN "price_tetri" TO "price_cents";--> statement-breakpoint
UPDATE "route_prices" SET "price_cents" = GREATEST(round("price_cents" / 100.0 / 2.5837), 1)::int * 100;--> statement-breakpoint
ALTER TABLE "bookings" RENAME COLUMN "amount_tetri" TO "amount_cents";--> statement-breakpoint
ALTER TABLE "bookings" RENAME COLUMN "commission_tetri" TO "commission_cents";--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "currency" text DEFAULT 'GEL' NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ALTER COLUMN "currency" SET DEFAULT 'USD';--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "checkout_url" text;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "refund_cents" integer;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "refund_status" text;
