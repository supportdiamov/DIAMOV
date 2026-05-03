import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  const sellers = await prisma.seller.findMany({
    include: { listings: { select: { id: true, title: true } } },
  })

  sellers.forEach((s) => {
    console.log("---")
    console.log(`${s.shopName} (${s.listings.length} annonces):`)
    s.listings.forEach((l) => console.log(`  - ${l.title}`))
  })

  const users = await prisma.user.count()
  const total = await prisma.listing.count()
  const boostPacks = await prisma.boostPack.count()

  console.log("---")
  console.log(`Total users: ${users}`)
  console.log(`Total listings: ${total}`)
  console.log(`Total boost packs: ${boostPacks}`)
}

main().finally(() => prisma["$disconnect"]())
