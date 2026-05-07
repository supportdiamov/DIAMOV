-- Drop existing FK constraints (if they exist) to recreate them as nullable
ALTER TABLE "leads" DROP CONSTRAINT IF EXISTS "leads_listing_id_fkey";
ALTER TABLE "leads" DROP CONSTRAINT IF EXISTS "leads_seller_id_fkey";

-- Allow NULL on listing_id and seller_id (general exchange requests)
ALTER TABLE "leads" ALTER COLUMN "listing_id" DROP NOT NULL;
ALTER TABLE "leads" ALTER COLUMN "seller_id" DROP NOT NULL;

-- Recreate FKs allowing NULL
ALTER TABLE "leads"
    ADD CONSTRAINT "leads_listing_id_fkey"
    FOREIGN KEY ("listing_id") REFERENCES "listings"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "leads"
    ADD CONSTRAINT "leads_seller_id_fkey"
    FOREIGN KEY ("seller_id") REFERENCES "sellers"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
