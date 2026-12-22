import { PrismaClient, PropertyType, AvailabilityStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const seedEmail = process.env.ADMIN_SEED_EMAIL;
  const seedPassword = process.env.ADMIN_SEED_PASSWORD;
  if (!seedEmail || !seedPassword) {
    console.error(
      "❌ ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD are required to run the seed."
    );
    process.exit(1);
  }
  const hashedPassword = await bcrypt.hash(seedPassword, 12);
  const normalizedEmail = seedEmail.trim().toLowerCase();
  await prisma.admin.upsert({
    where: { email: normalizedEmail },
    update: { password: hashedPassword },
    create: {
      email: normalizedEmail,
      password: hashedPassword,
    },
  });

  const agency1 = await prisma.agency.upsert({
    where: { id: "agency1" },
    update: {},
    create: {
      id: "agency1",
      name: "Agence Immo Plus",
      contactEmail: "contact@immo-plus.com",
      leadEmail: "leads@immo-plus.com",
      phone: "+225 01 02 03 04",
      commissionRate: 10.0,
      active: true,
      verified: true,
    },
  });

  const agency2 = await prisma.agency.upsert({
    where: { id: "agency2" },
    update: {},
    create: {
      id: "agency2",
      name: "Sunset Real Estate",
      contactEmail: "info@sunset.re",
      leadEmail: "rental@sunset.re",
      phone: "+225 05 06 07 08",
      commissionRate: 12.0,
      active: true,
      verified: true,
    },
  });

  const propertiesData = [
    {
      agencyId: agency1.id,
      title: "Appartement Cocody - Vue sur lagune",
      description: "Magnifique appartement meublé de 2 chambres avec vue panoramique sur la lagune. Cuisine équipée, salon spacieux, climatisation.",
      type: PropertyType.APARTMENT,
      location: "Cocody, Abidjan",
      address: "Rue des Jardins, Cocody",
      latitude: 5.36,
      longitude: -4.01,
      area: 120,
      bedrooms: 2,
      bathrooms: 2,
      amenities: ["WiFi", "AC", "Parking", "Cuisine"],
      pricePerNight: 25000,
      pricePerMonth: 350000,
      sanitaryScore: 4,
      sanitaryComment: "Très bon état, nettoyage professionnel",
      sanitaryControlDate: new Date("2026-01-15"),
      published: true,
    },
    {
      agencyId: agency1.id,
      title: "Villa meublée - Zone 4",
      description: "Villa de standing avec piscine, 3 chambres, idéale pour famille ou expatriés. Gardiennage 24/7.",
      type: PropertyType.VILLA,
      location: "Zone 4, Abidjan",
      address: "Boulevard de la République",
      latitude: 5.34,
      longitude: -4.03,
      area: 250,
      bedrooms: 3,
      bathrooms: 3,
      amenities: ["WiFi", "AC", "Parking", "Piscine", "Cuisine"],
      pricePerNight: 60000,
      pricePerMonth: 800000,
      sanitaryScore: 5,
      sanitaryComment: "Excellent état, entretien quotidien",
      sanitaryControlDate: new Date("2026-02-01"),
      published: true,
    },
    {
      agencyId: agency1.id,
      title: "Studio meublé - Plateau",
      description: "Studio moderne en plein cœur du Plateau, proche des administrations et commerces. Idéal pour professionnel.",
      type: PropertyType.APARTMENT,
      location: "Plateau, Abidjan",
      latitude: 5.32,
      longitude: -4.02,
      area: 45,
      bedrooms: 1,
      bathrooms: 1,
      amenities: ["WiFi", "AC", "Cuisine"],
      pricePerNight: 15000,
      pricePerMonth: 200000,
      sanitaryScore: 3,
      sanitaryComment: "Bon état général, rénovation récente",
      sanitaryControlDate: new Date("2026-03-10"),
      published: true,
    },
    {
      agencyId: agency2.id,
      title: "Appartement chic - Marcory",
      description: "Appartement haut standing, 2 chambres, salle de sport, parking sécurisé. Proche des restaurants et supermarchés.",
      type: PropertyType.APARTMENT,
      location: "Marcory, Abidjan",
      latitude: 5.33,
      longitude: -4.0,
      area: 140,
      bedrooms: 2,
      bathrooms: 2,
      amenities: ["WiFi", "AC", "Parking", "Gym", "Cuisine"],
      pricePerNight: 35000,
      pricePerMonth: 450000,
      sanitaryScore: 4,
      sanitaryComment: "Très propre, entretien régulier",
      sanitaryControlDate: new Date("2026-02-20"),
      published: true,
    },
    {
      agencyId: agency2.id,
      title: "Chambre d'hôtel - Hôtel Ivoire",
      description: "Chambre premium avec vue sur la ville, petit-déjeuner inclus, accès piscine et spa.",
      type: PropertyType.HOTEL_ROOM,
      location: "Cocody, Abidjan",
      latitude: 5.35,
      longitude: -4.01,
      area: 30,
      bedrooms: 1,
      bathrooms: 1,
      amenities: ["WiFi", "AC", "Petit-déjeuner", "Piscine"],
      pricePerNight: 55000,
      pricePerMonth: 0,
      sanitaryScore: 5,
      sanitaryComment: "Normes hôtelières internationales",
      sanitaryControlDate: new Date("2026-01-05"),
      published: true,
    },
    {
      agencyId: agency2.id,
      title: "Maison traditionnelle - Grand-Bassam",
      description: "Belle maison coloniale rénovée, à 5 minutes de la plage. Jardin tropical, terrasse, hamac.",
      type: PropertyType.HOUSE,
      location: "Grand-Bassam",
      latitude: 5.2,
      longitude: -3.73,
      area: 180,
      bedrooms: 3,
      bathrooms: 2,
      amenities: ["WiFi", "Jardin", "Terrasse", "Parking"],
      pricePerNight: 40000,
      pricePerMonth: 500000,
      sanitaryScore: 4,
      sanitaryComment: "Charme authentique, propreté impeccable",
      sanitaryControlDate: new Date("2026-03-01"),
      published: true,
    },
  ];

  for (const data of propertiesData) {
    const property = await prisma.property.create({
      data: {
        ...data,
        type: data.type, // déjà PropertyType
        photos: {
          create: [
            { url: "/sample.jpg", order: 0 },
            { url: "/sample.jpg", order: 1 },
          ],
        },
        availability: {
          create: Array.from({ length: 30 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() + i);
            return {
              date,
              status: i % 7 === 0 ? AvailabilityStatus.UNAVAILABLE : AvailabilityStatus.AVAILABLE,
            };
          }),
        },
      },
    });

    // Premier bien reçoit un lead de test (upsert pour éviter les doublons)
    if (data === propertiesData[0]) {
      await prisma.lead.upsert({
        where: { leadCode: "LEAD-20260701-A1B2" },
        update: {},
        create: {
          propertyId: property.id,
          agencyId: property.agencyId,
          clientName: "Jean Dupont",
          clientEmail: "jean@example.com",
          clientPhone: "+33 6 12 34 56 78",
          desiredDates: "15/07/2026 - 30/07/2026",
          message: "Je souhaite réserver pour les vacances.",
          leadCode: "LEAD-20260701-A1B2",
          status: "SENT",
        },
      });
    }
  }

  console.log("✅ Seed terminé avec succès.");
}

main()
  .catch((e) => {
    console.error("❌ Erreur pendant le seed :", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });