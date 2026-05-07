-- AlterTable
ALTER TABLE "sellers" ADD COLUMN IF NOT EXISTS "cover_image" TEXT;

-- AlterTable
ALTER TABLE "seller_applications" ADD COLUMN IF NOT EXISTS "shop_logo" TEXT;
ALTER TABLE "seller_applications" ADD COLUMN IF NOT EXISTS "cover_image" TEXT;
