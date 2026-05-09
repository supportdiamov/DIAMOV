-- Ajout des champs CNI / vérification d'identité oubliés sur SellerApplication.
-- Migration additive : tous les nouveaux champs sont nullables et `shop_photos`
-- a un default vide, donc les candidatures existantes restent valides.

ALTER TABLE "seller_applications" ADD COLUMN IF NOT EXISTS "owner_name" TEXT;
ALTER TABLE "seller_applications" ADD COLUMN IF NOT EXISTS "cni_number" TEXT;
ALTER TABLE "seller_applications" ADD COLUMN IF NOT EXISTS "cni_photo" TEXT;
ALTER TABLE "seller_applications" ADD COLUMN IF NOT EXISTS "cni_photo_verso" TEXT;
ALTER TABLE "seller_applications" ADD COLUMN IF NOT EXISTS "registre_commerce" TEXT;
ALTER TABLE "seller_applications" ADD COLUMN IF NOT EXISTS "shop_photos" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
