import { PrismaClient } from "@prisma/client"
import * as bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding database...")

  // Clean existing data
  await prisma.boostOrder.deleteMany()
  await prisma.lead.deleteMany()
  await prisma.listing.deleteMany()
  await prisma.sellerApplication.deleteMany()
  await prisma.seller.deleteMany()
  await prisma.boostPack.deleteMany()
  await prisma.user.deleteMany()

  // ── Users ──────────────────────────────────────
  const passwordHash = await bcrypt.hash("seller2025", 10)
  const adminHash = await bcrypt.hash("admin2025", 10)
  const clientHash = await bcrypt.hash("client2025", 10)

  const userAfcoms = await prisma.user.create({
    data: {
      email: "afcoms@sentech.sn",
      password: await bcrypt.hash("afcoms2025", 10),
      name: "AfComs",
      role: "SELLER",
      phone: "+221 77 876 01 23",
      city: "Dakar",
    },
  })

  const userMalick = await prisma.user.create({
    data: {
      email: "malick@sentech.sn",
      password: await bcrypt.hash("malick2025", 10),
      name: "Malick Commerce & services",
      role: "SELLER",
      phone: "+221 78 361 48 59",
      city: "Dakar",
    },
  })

  const userDiwane = await prisma.user.create({
    data: {
      email: "diwane@sentech.sn",
      password: await bcrypt.hash("diwane2025", 10),
      name: "Diwane Apple",
      role: "SELLER",
      phone: "+221775723147",
      city: "Dakar",
    },
  })

  const userSenstore = await prisma.user.create({
    data: {
      email: "senstore@sentech.sn",
      password: await bcrypt.hash("senstore2025", 10),
      name: "Sen Store Phone",
      role: "SELLER",
      phone: "+221778464833",
      city: "Dakar",
    },
  })

  const userAdmin = await prisma.user.create({
    data: {
      email: "admin@sentech.sn",
      password: adminHash,
      name: "Admin SenTech",
      role: "ADMIN",
      phone: "+221773456789",
      city: "Dakar",
    },
  })

  const userClient = await prisma.user.create({
    data: {
      email: "client@test.com",
      password: clientHash,
      name: "Client Test",
      role: "CLIENT",
      phone: "+221771234567",
      city: "Dakar",
    },
  })

  console.log("✅ Users created")

  // ── Sellers ────────────────────────────────────
  const sellerAfcoms = await prisma.seller.create({
    data: {
      userId: userAfcoms.id,
      shopName: "AfComs",
      city: "Dakar",
      whatsapp: "+221 77 876 01 23",
      verified: true,
      rating: 4.8,
      description: "Spécialiste iPhone de confiance",
    },
  })

  const sellerMalick = await prisma.seller.create({
    data: {
      userId: userMalick.id,
      shopName: "Malick Commerce & services",
      city: "Dakar",
      whatsapp: "+221 78 361 48 59",
      verified: true,
      rating: 4.8,
      description: "Votre partenaire tech de confiance",
    },
  })

  const sellerDiwane = await prisma.seller.create({
    data: {
      userId: userDiwane.id,
      shopName: "Diwane Apple",
      city: "Dakar",
      whatsapp: "+221775723147",
      verified: true,
      rating: 4.8,
      description: "iPhones premium garantis",
    },
  })

  const sellerSenstore = await prisma.seller.create({
    data: {
      userId: userSenstore.id,
      shopName: "Sen Store Phone",
      city: "Dakar",
      whatsapp: "+221778464833",
      verified: true,
      rating: 4.8,
      description: "Le meilleur de Dakar",
    },
  })

  console.log("✅ Sellers created")

  // ── Listings ───────────────────────────────────
  const sellers = [sellerAfcoms, sellerMalick, sellerDiwane, sellerSenstore]

  const listingsData = [
    {
      sellerId: sellers[0].id,
      title: "iPhone 14 Pro Max 256GB Violet Foncé",
      model: "iPhone 14 Pro Max",
      capacity: "256GB",
      color: "Violet",
      condition: "Comme neuf",
      priceCFA: 450000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Iphone%20116%20pro%20max.jpg-PmFzapvJ3zrlOLV6SAak1Rdw9W3pRQ.webp"],
      description: "iPhone 14 Pro Max en excellent état, batterie à 95%. Aucune rayure visible.",
      allowExchange: true,
      status: "PUBLISHED" as const,
      featuredUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: sellers[1].id,
      title: "iPhone 13 128GB Blanc",
      model: "iPhone 13",
      capacity: "128GB",
      color: "Blanc",
      condition: "Très bon",
      priceCFA: 205000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/iphone%2014.jpg-olOGljlk63mz6zo0aBUDA9jkefrQ0a.png"],
      description: "iPhone 13 en très bon état, batterie à 92%. Aucune rayure visible.",
      allowExchange: true,
      status: "PUBLISHED" as const,
    },
    {
      sellerId: sellers[2].id,
      title: "iPhone 15 Pro 512GB Titane Naturel",
      model: "iPhone 15 Pro",
      capacity: "512GB",
      color: "Titane Naturel",
      condition: "Neuf",
      priceCFA: 560000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Iphone%2015%20pro-unzYaFwRrDhzjKaeaK2meJxWXWa04x.jpg"],
      description: "iPhone 15 Pro neuf, jamais utilisé. Garantie 1 an.",
      allowExchange: true,
      status: "PUBLISHED" as const,
      featuredUntil: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: sellers[3].id,
      title: "iPhone 12 Pro 256GB Bleu Pacifique",
      model: "iPhone 12 Pro",
      capacity: "256GB",
      color: "Bleu",
      condition: "Bon",
      priceCFA: 210000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/iPhone%2012%20Pro%20Max-rF052D7lShd6IdudruIzvjmeIkOU3J.jpg"],
      description: "iPhone 12 Pro en bon état, batterie à 88%.",
      allowExchange: true,
      status: "PUBLISHED" as const,
    },
    {
      sellerId: sellers[0].id,
      title: "iPhone 15 Plus 256GB Rose",
      model: "iPhone 15 Plus",
      capacity: "256GB",
      color: "Rose",
      condition: "Excellent",
      priceCFA: 495000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/iphone%2015%20plus-VcYsoAPopoV6aofoxnJbV5zXZb054H.png"],
      description: "iPhone 15 Plus rose en excellent état.",
      allowExchange: true,
      status: "PUBLISHED" as const,
    },
    {
      sellerId: sellers[1].id,
      title: "iPhone 14 128GB Noir",
      model: "iPhone 14",
      capacity: "128GB",
      color: "Noir",
      condition: "Très bon",
      priceCFA: 350000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/iphone%2014.jpg-olOGljlk63mz6zo0aBUDA9jkefrQ0a.png"],
      description: "iPhone 14 noir en très bon état.",
      allowExchange: true,
      status: "PUBLISHED" as const,
    },
    {
      sellerId: sellers[2].id,
      title: "iPhone 12 Pro 128GB Argent",
      model: "iPhone 12 Pro",
      capacity: "128GB",
      color: "Argent",
      condition: "Excellent",
      priceCFA: 195000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Iphone%2012%20pro-X7QJiN0stcC5RQQ1vEZhWCpThjaO3f.jpg"],
      description: "iPhone 12 Pro argent en excellent état, batterie à 90%. Écran impeccable.",
      allowExchange: true,
      status: "PUBLISHED" as const,
      featuredUntil: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: sellers[0].id,
      title: "iPhone XR 128GB Bleu",
      model: "iPhone XR",
      capacity: "128GB",
      color: "Bleu",
      condition: "Bon",
      priceCFA: 125000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Iphone%20XR-YmuvZBx6zxNeBPjnjueIbi2kjJr6rR.jpg"],
      description: "iPhone XR bleu en bon état, batterie à 85%. Parfait pour un usage quotidien.",
      allowExchange: true,
      status: "PUBLISHED" as const,
    },
    {
      sellerId: sellers[3].id,
      title: "iPhone 17 256GB Blanc",
      model: "iPhone 17",
      capacity: "256GB",
      color: "Blanc",
      condition: "Neuf",
      priceCFA: 680000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/iphone17_white-axVpY1WUc2zq8ZqVD65WHqJBsDzlCE.jpeg"],
      description: "iPhone 17 blanc neuf, jamais déballé. Garantie constructeur complète.",
      allowExchange: false,
      status: "PUBLISHED" as const,
      featuredUntil: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: sellers[1].id,
      title: "iPhone 16e 128GB Argent",
      model: "iPhone 16",
      capacity: "128GB",
      color: "Argent",
      condition: "Comme neuf",
      priceCFA: 425000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Iphone%2016e-6lkjX60u4EEt3MY0fl68GPsQIHa8Up.jpg"],
      description: "iPhone 16 argent comme neuf, batterie à 100%. Utilisé 2 semaines seulement.",
      allowExchange: true,
      status: "PUBLISHED" as const,
      featuredUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: sellers[2].id,
      title: "iPhone 12 128GB Violet",
      model: "iPhone 12",
      capacity: "128GB",
      color: "Violet",
      condition: "Très bon",
      priceCFA: 175000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Iphone%2012.jpg-baLmWInCByXHtNZeJdZzEiFHTuhNlU.webp"],
      description: "iPhone 12 violet en très bon état, batterie à 89%. Couleur rare et élégante.",
      allowExchange: true,
      status: "PUBLISHED" as const,
    },
    {
      sellerId: sellers[0].id,
      title: "iPhone 15 Pro Max 512GB Titane Bleu",
      model: "iPhone 15 Pro Max",
      capacity: "512GB",
      color: "Titane Bleu",
      condition: "Neuf",
      priceCFA: 725000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Iphone%2015%20pro%20max.jpg-SapMp7SL5DQ1yY6Ipme8R6PRUgG5ks.webp"],
      description: "iPhone 15 Pro Max titane bleu neuf, scellé. Le summum de la technologie Apple.",
      allowExchange: false,
      status: "PUBLISHED" as const,
      featuredUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: sellers[3].id,
      title: "iPhone 17 Pro Max 512GB Blanc",
      model: "iPhone 17 Pro Max",
      capacity: "512GB",
      color: "Blanc",
      condition: "Neuf",
      priceCFA: 850000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/iphone17_pro_max%20blanc-vjIDSao5X43wmjdPnafuLTXjS5W9zg.jpeg"],
      description: "iPhone 17 Pro Max blanc neuf, dernier modèle disponible. Performance ultime.",
      allowExchange: false,
      status: "PUBLISHED" as const,
      featuredUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: sellers[1].id,
      title: "iPhone 11 128GB Rouge",
      model: "iPhone 11",
      capacity: "128GB",
      color: "Rouge",
      condition: "Bon",
      priceCFA: 145000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Iphone%2011.jpg-2xPlbBrwp91KYPzZV6yVI7ZR1Oo1uw.webp"],
      description: "iPhone 11 rouge (PRODUCT)RED en bon état, batterie à 84%. Excellent rapport qualité-prix.",
      allowExchange: true,
      status: "PUBLISHED" as const,
    },
    {
      sellerId: sellers[2].id,
      title: "iPhone Air 256GB Blanc",
      model: "iPhone Air",
      capacity: "256GB",
      color: "Blanc",
      condition: "Neuf",
      priceCFA: 620000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Iphone%20AIR-vC3NlQTPf5Ubuomh5pOr8GU1iRvxHc.webp"],
      description: "iPhone Air blanc neuf, design ultra-fin et léger. Innovation Apple à son meilleur.",
      allowExchange: false,
      status: "PUBLISHED" as const,
      featuredUntil: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: sellers[0].id,
      title: "iPhone 16 256GB Rose",
      model: "iPhone 16",
      capacity: "256GB",
      color: "Rose",
      condition: "Excellent",
      priceCFA: 485000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Iphone%2016.jpg-jwq91ls2iqlP3KAHbbsWvEgPkJEIWX.webp"],
      description: "iPhone 16 rose en excellent état, batterie à 98%. Couleur tendance et moderne.",
      allowExchange: true,
      status: "PUBLISHED" as const,
      featuredUntil: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    },
    {
      sellerId: sellers[3].id,
      title: "iPhone 11 Pro 256GB Or",
      model: "iPhone 11 Pro",
      capacity: "256GB",
      color: "Or",
      condition: "Très bon",
      priceCFA: 185000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Iphone%2011%20pro-PYIQfZzgpW3X5peshzAJ31zTZOglIe.jpg"],
      description: "iPhone 11 Pro or en très bon état, batterie à 87%. Triple caméra professionnelle.",
      allowExchange: true,
      status: "PUBLISHED" as const,
    },
    {
      sellerId: sellers[1].id,
      title: "iPhone 17 Pro Max 1TB Orange",
      model: "iPhone 17 Pro Max",
      capacity: "1TB",
      color: "Or",
      condition: "Neuf",
      priceCFA: 950000,
      city: "Dakar",
      photos: ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/iphone17_pro_max-hmv7ZsaxPSOFvdE9Te86BzHzmIQdCL.jpeg"],
      description: "iPhone 17 Pro Max orange 1TB neuf, capacité maximale. Édition exclusive et rare.",
      allowExchange: false,
      status: "PUBLISHED" as const,
      featuredUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
  ]

  for (const data of listingsData) {
    await prisma.listing.create({ data })
  }

  console.log("✅ Listings created")

  // ── Boost Packs ────────────────────────────────
  await prisma.boostPack.createMany({
    data: [
      {
        name: "Boost 3 jours",
        durationDays: 3,
        priceCFA: 2500,
        description: "Mettez en avant votre annonce pendant 3 jours",
      },
      {
        name: "Boost 7 jours",
        durationDays: 7,
        priceCFA: 5000,
        description: "Mettez en avant votre annonce pendant 7 jours",
      },
      {
        name: "Boost 30 jours",
        durationDays: 30,
        priceCFA: 18000,
        description: "Mettez en avant votre annonce pendant 30 jours",
      },
    ],
  })

  console.log("✅ Boost packs created")
  console.log("🎉 Seed complete!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
