/**
 * Script one-shot pour migrer toutes les images base64 stockées en BDD
 * vers Cloudinary.
 *
 * Champs visités :
 *   - Seller.logo, Seller.coverImage
 *   - Listing.photos[]
 *   - SellerApplication.shopLogo, SellerApplication.coverImage, SellerApplication.proofPhotos[]
 *   - BlogPost.coverImage
 *
 * Pour chaque valeur :
 *   - Si commence par "data:image/" → uploadée sur Cloudinary, remplacée par l'URL
 *   - Sinon (URL HTTP, déjà Cloudinary, vide) → laissée telle quelle
 *
 * Idempotent : peut être ré-exécuté sans risque (rien ne sera retraité une
 * fois migré).
 *
 * Usage :
 *   - Local  :  npx tsx scripts/migrate-images-to-cloudinary.ts
 *   - VPS    :  cd /var/www/diamov && npx tsx scripts/migrate-images-to-cloudinary.ts
 *
 * Variables d'env requises : DATABASE_URL, CLOUDINARY_URL.
 */
import { PrismaClient } from "@prisma/client"
import { uploadImage, isDataUri, type UploadFolder } from "../lib/cloudinary"

const prisma = new PrismaClient()

interface Stats {
  scanned: number
  migrated: number
  skipped: number
  failed: number
}

const stats: Stats = { scanned: 0, migrated: 0, skipped: 0, failed: 0 }

/**
 * Migre une string : si data URI base64, l'upload et renvoie l'URL.
 * Sinon, renvoie la valeur d'origine.
 */
async function migrateOne(
  value: string | null | undefined,
  folder: UploadFolder,
  context: string
): Promise<string | null | undefined> {
  if (!value) return value
  stats.scanned += 1
  if (!isDataUri(value)) {
    stats.skipped += 1
    return value
  }
  try {
    const result = await uploadImage(value, folder)
    stats.migrated += 1
    console.log(`  ✓ ${context} → ${result.url}`)
    return result.url
  } catch (err) {
    stats.failed += 1
    const msg = err instanceof Error ? err.message : String(err)
    console.error(`  ✗ ${context} : ${msg}`)
    return value
  }
}

async function migrateSellers() {
  console.log("\n[Seller] migration logo + coverImage…")
  const sellers = await prisma.seller.findMany({
    select: { id: true, shopName: true, logo: true, coverImage: true },
  })
  for (const s of sellers) {
    const newLogo = await migrateOne(s.logo, "seller-logos", `seller:${s.shopName} logo`)
    const newCover = await migrateOne(s.coverImage, "seller-covers", `seller:${s.shopName} cover`)
    if (newLogo !== s.logo || newCover !== s.coverImage) {
      await prisma.seller.update({
        where: { id: s.id },
        data: {
          logo: newLogo ?? null,
          coverImage: newCover ?? null,
        },
      })
    }
  }
}

async function migrateListings() {
  console.log("\n[Listing] migration photos[]…")
  const listings = await prisma.listing.findMany({
    select: { id: true, title: true, photos: true },
  })
  for (const l of listings) {
    if (!l.photos.length) continue
    const newPhotos: string[] = []
    let changed = false
    for (let i = 0; i < l.photos.length; i++) {
      const photo = l.photos[i]
      const migrated = await migrateOne(photo, "listings", `listing:${l.title} #${i + 1}`)
      newPhotos.push(migrated ?? photo)
      if (migrated !== photo) changed = true
    }
    if (changed) {
      await prisma.listing.update({
        where: { id: l.id },
        data: { photos: newPhotos },
      })
    }
  }
}

async function migrateApplications() {
  console.log("\n[SellerApplication] migration logos + cover + proofPhotos[]…")
  const apps = await prisma.sellerApplication.findMany({
    select: {
      id: true,
      shopName: true,
      shopLogo: true,
      coverImage: true,
      proofPhotos: true,
    },
  })
  for (const a of apps) {
    const newLogo = await migrateOne(
      a.shopLogo,
      "seller-logos",
      `application:${a.shopName} logo`,
    )
    const newCover = await migrateOne(
      a.coverImage,
      "seller-covers",
      `application:${a.shopName} cover`,
    )
    let proofPhotos = a.proofPhotos
    let proofsChanged = false
    if (a.proofPhotos.length) {
      const newProofs: string[] = []
      for (let i = 0; i < a.proofPhotos.length; i++) {
        const photo = a.proofPhotos[i]
        const migrated = await migrateOne(
          photo,
          "seller-cni",
          `application:${a.shopName} proof #${i + 1}`,
        )
        newProofs.push(migrated ?? photo)
        if (migrated !== photo) proofsChanged = true
      }
      if (proofsChanged) proofPhotos = newProofs
    }
    if (newLogo !== a.shopLogo || newCover !== a.coverImage || proofsChanged) {
      await prisma.sellerApplication.update({
        where: { id: a.id },
        data: {
          shopLogo: newLogo ?? null,
          coverImage: newCover ?? null,
          proofPhotos,
        },
      })
    }
  }
}

async function migrateBlogPosts() {
  console.log("\n[BlogPost] migration coverImage…")
  const posts = await prisma.blogPost.findMany({
    select: { id: true, title: true, coverImage: true },
  })
  for (const p of posts) {
    const newCover = await migrateOne(p.coverImage, "blog", `blog:${p.title}`)
    if (newCover !== p.coverImage) {
      await prisma.blogPost.update({
        where: { id: p.id },
        data: { coverImage: newCover ?? null },
      })
    }
  }
}

async function main() {
  if (!process.env.CLOUDINARY_URL) {
    throw new Error(
      "CLOUDINARY_URL non défini. Vérifiez votre .env avant de lancer le script.",
    )
  }
  console.log("Migration des images base64 → Cloudinary")
  console.log("========================================")
  const start = Date.now()

  await migrateSellers()
  await migrateListings()
  await migrateApplications()
  await migrateBlogPosts()

  const elapsed = ((Date.now() - start) / 1000).toFixed(1)
  console.log("\nRésumé :")
  console.log(`  Champs visités  : ${stats.scanned}`)
  console.log(`  Migrés          : ${stats.migrated}`)
  console.log(`  Ignorés (déjà ok): ${stats.skipped}`)
  console.log(`  Échecs          : ${stats.failed}`)
  console.log(`  Durée           : ${elapsed}s`)
}

main()
  .catch((err) => {
    console.error("Migration échouée :", err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
