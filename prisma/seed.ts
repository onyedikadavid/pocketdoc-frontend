import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

const doctors = [
  {
    name: "Dr. Amara Chukwu",
    email: "amara.chukwu@pocketdoc.dev",
    specialty: "Dermatologist",
    bio: "Board-certified dermatologist specializing in inflammatory and pigmentary skin conditions.",
    yearsExp: 11,
    rating: 4.9,
    reviewCount: 312,
    consultFee: 8500,
  },
  {
    name: "Dr. Felix Okoro",
    email: "felix.okoro@pocketdoc.dev",
    specialty: "General Practitioner",
    bio: "Primary care physician focused on preventive medicine and chronic disease management.",
    yearsExp: 7,
    rating: 4.7,
    reviewCount: 201,
    consultFee: 5000,
  },
  {
    name: "Dr. Ngozi Bello",
    email: "ngozi.bello@pocketdoc.dev",
    specialty: "Pediatrician",
    bio: "Pediatric specialist with a focus on infant dermatology and early childhood care.",
    yearsExp: 14,
    rating: 5.0,
    reviewCount: 178,
    consultFee: 6500,
  },
  {
    name: "Dr. Tunde Afolabi",
    email: "tunde.afolabi@pocketdoc.dev",
    specialty: "Dermatologist",
    bio: "Cosmetic and clinical dermatologist, specializing in acne, eczema, and pigmentation disorders.",
    yearsExp: 9,
    rating: 4.8,
    reviewCount: 264,
    consultFee: 9000,
  },
];

const DEMO_PASSWORD = "Doctor123!"; // demo password — have real doctors change this after first login

async function main() {
  for (const d of doctors) {
    const passwordHash = hashPassword(DEMO_PASSWORD);
    await prisma.user.upsert({
      where: { email: d.email },
      update: {},
      create: {
        name: d.name,
        email: d.email,
        passwordHash,
        role: "DOCTOR",
        doctorProfile: {
          create: {
            specialty: d.specialty,
            licenseNo: "DEMO-LICENSE",
            bio: d.bio,
            yearsExp: d.yearsExp,
            rating: d.rating,
            reviewCount: d.reviewCount,
            consultFee: d.consultFee,
            verified: true,
            available: true,
          },
        },
      },
    });
  }

  // One demo pharmacy account so the pharmacy portal has something to log into.
  const pharmacyEmail = "greencross@pocketdoc.dev";
  await prisma.user.upsert({
    where: { email: pharmacyEmail },
    update: {},
    create: {
      name: "Green Cross Pharmacy",
      email: pharmacyEmail,
      passwordHash: hashPassword(DEMO_PASSWORD),
      role: "PHARMACY",
      pharmacyProfile: {
        create: {
          storeName: "Green Cross Pharmacy — Lekki Branch",
          address: "14 Admiralty Way, Lekki Phase 1, Lagos",
          licenseNo: "DEMO-LICENSE",
          verified: true,
        },
      },
    },
  });

  console.log(`Seeded ${doctors.length} demo doctors and 1 demo pharmacy.`);
  console.log(`Demo login password for all seeded accounts: ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
