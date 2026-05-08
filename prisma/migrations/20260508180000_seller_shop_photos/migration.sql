-- Galerie photos boutique (copiée depuis candidature à l'approbation ; éditable sur /seller/shop)
ALTER TABLE "sellers" ADD COLUMN "shop_photos" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
