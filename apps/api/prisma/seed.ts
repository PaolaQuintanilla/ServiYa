import { randomUUID } from 'node:crypto';
import { PrismaClient, PriceType } from '@prisma/client';

const prisma = new PrismaClient();

// Generic metro centre — coordinates are placeholder; the launch geography
// decision is deferred. Providers are scattered around it so radius search
// returns varied distances.
const CENTER = { lat: 40.7128, lng: -74.006 };

type SeedService = {
  categorySlug: string;
  title: string;
  description: string;
  priceType: PriceType;
  priceAmount: number | null;
};

type SeedProvider = {
  email: string;
  displayName: string;
  bio: string;
  avgRating: number;
  totalJobs: number;
  serviceRadiusKm: number;
  isAvailable: boolean;
  // Offsets in degrees from CENTER (~0.01deg ≈ 1.1km lat).
  dLat: number;
  dLng: number;
  services: SeedService[];
};

const categories: { slug: string; name: string; parentSlug?: string }[] = [
  { slug: 'home', name: 'Home' },
  { slug: 'plumbing', name: 'Plumbing', parentSlug: 'home' },
  { slug: 'cleaning', name: 'Cleaning' },
  { slug: 'handyman', name: 'Handyman' },
  { slug: 'beauty', name: 'Beauty' },
  { slug: 'tutoring', name: 'Tutoring' },
];

const providers: SeedProvider[] = [
  {
    email: 'ana.cleaner@example.com',
    displayName: 'Ana — Sparkle Cleaning',
    bio: 'Detail-oriented home and apartment cleaning. Eco-friendly products.',
    avgRating: 4.9,
    totalJobs: 212,
    serviceRadiusKm: 15,
    isAvailable: true,
    dLat: 0.004,
    dLng: 0.003,
    services: [
      {
        categorySlug: 'cleaning',
        title: 'Standard home cleaning',
        description: 'Up to 3 bedrooms, kitchen and bathrooms.',
        priceType: 'HOURLY',
        priceAmount: 35,
      },
      {
        categorySlug: 'cleaning',
        title: 'Deep clean',
        description: 'Move-in/move-out deep cleaning.',
        priceType: 'FIXED',
        priceAmount: 180,
      },
    ],
  },
  {
    email: 'bob.plumb@example.com',
    displayName: 'Bob the Plumber',
    bio: 'Licensed plumber, 12 years experience. Leaks, installs, emergencies.',
    avgRating: 4.7,
    totalJobs: 340,
    serviceRadiusKm: 25,
    isAvailable: true,
    dLat: -0.012,
    dLng: 0.008,
    services: [
      {
        categorySlug: 'plumbing',
        title: 'Leak repair',
        description: 'Diagnose and fix leaks under sinks and fixtures.',
        priceType: 'FIXED',
        priceAmount: 90,
      },
      {
        categorySlug: 'plumbing',
        title: 'Water heater install',
        description: 'Supply and fit a new water heater.',
        priceType: 'QUOTE',
        priceAmount: null,
      },
    ],
  },
  {
    email: 'carlos.handy@example.com',
    displayName: 'Carlos Handyman Services',
    bio: 'Furniture assembly, mounting, small repairs around the house.',
    avgRating: 4.6,
    totalJobs: 158,
    serviceRadiusKm: 20,
    isAvailable: true,
    dLat: 0.02,
    dLng: -0.015,
    services: [
      {
        categorySlug: 'handyman',
        title: 'Furniture assembly',
        description: 'Flat-pack furniture assembled and secured.',
        priceType: 'HOURLY',
        priceAmount: 40,
      },
    ],
  },
  {
    email: 'diana.beauty@example.com',
    displayName: 'Diana Mobile Beauty',
    bio: 'Hair and makeup at your home for events and weddings.',
    avgRating: 5.0,
    totalJobs: 96,
    serviceRadiusKm: 30,
    isAvailable: true,
    dLat: -0.006,
    dLng: -0.004,
    services: [
      {
        categorySlug: 'beauty',
        title: 'Event makeup',
        description: 'Professional makeup for one person.',
        priceType: 'FIXED',
        priceAmount: 120,
      },
      {
        categorySlug: 'beauty',
        title: 'Bridal hair & makeup',
        description: 'Trial plus day-of styling.',
        priceType: 'QUOTE',
        priceAmount: null,
      },
    ],
  },
  {
    email: 'emma.tutor@example.com',
    displayName: 'Emma — Math & Science Tutor',
    bio: 'Patient tutor for high-school math and physics.',
    avgRating: 4.8,
    totalJobs: 74,
    serviceRadiusKm: 10,
    isAvailable: true,
    dLat: 0.001,
    dLng: 0.012,
    services: [
      {
        categorySlug: 'tutoring',
        title: 'Math tutoring',
        description: 'Algebra, calculus and exam prep.',
        priceType: 'HOURLY',
        priceAmount: 45,
      },
    ],
  },
  {
    email: 'frank.clean@example.com',
    displayName: 'Frank — Office Cleaning',
    bio: 'Reliable after-hours office and commercial cleaning.',
    avgRating: 4.4,
    totalJobs: 410,
    serviceRadiusKm: 40,
    isAvailable: true,
    dLat: 0.035,
    dLng: 0.028,
    services: [
      {
        categorySlug: 'cleaning',
        title: 'Office cleaning',
        description: 'Nightly or weekly commercial cleaning.',
        priceType: 'QUOTE',
        priceAmount: null,
      },
    ],
  },
  {
    email: 'grace.handy@example.com',
    displayName: 'Grace Repairs',
    bio: 'Painting, drywall patching and general fixes.',
    avgRating: 4.5,
    totalJobs: 121,
    serviceRadiusKm: 18,
    isAvailable: true,
    dLat: -0.018,
    dLng: -0.02,
    services: [
      {
        categorySlug: 'handyman',
        title: 'Interior painting',
        description: 'One room, paint included.',
        priceType: 'FIXED',
        priceAmount: 220,
      },
      {
        categorySlug: 'home',
        title: 'General home maintenance',
        description: 'Hourly help with odd jobs.',
        priceType: 'HOURLY',
        priceAmount: 38,
      },
    ],
  },
  {
    email: 'hugo.plumb@example.com',
    displayName: 'Hugo Plumbing Co.',
    bio: 'Drain cleaning and bathroom renovations.',
    avgRating: 4.3,
    totalJobs: 267,
    serviceRadiusKm: 22,
    isAvailable: false,
    dLat: 0.05,
    dLng: -0.04,
    services: [
      {
        categorySlug: 'plumbing',
        title: 'Drain unclogging',
        description: 'Clear blocked drains and pipes.',
        priceType: 'FIXED',
        priceAmount: 110,
      },
    ],
  },
  {
    email: 'ines.beauty@example.com',
    displayName: 'Inés Nails at Home',
    bio: 'Manicures and pedicures in the comfort of your home.',
    avgRating: 4.9,
    totalJobs: 188,
    serviceRadiusKm: 12,
    isAvailable: true,
    dLat: 0.008,
    dLng: -0.002,
    services: [
      {
        categorySlug: 'beauty',
        title: 'Gel manicure',
        description: 'Long-lasting gel manicure.',
        priceType: 'FIXED',
        priceAmount: 45,
      },
    ],
  },
  {
    email: 'james.tutor@example.com',
    displayName: 'James — Language Tutor',
    bio: 'Spanish and English conversation and grammar.',
    avgRating: 4.7,
    totalJobs: 53,
    serviceRadiusKm: 8,
    isAvailable: true,
    dLat: -0.003,
    dLng: 0.006,
    services: [
      {
        categorySlug: 'tutoring',
        title: 'Spanish lessons',
        description: 'All levels, conversational focus.',
        priceType: 'HOURLY',
        priceAmount: 30,
      },
    ],
  },
  {
    email: 'kate.clean@example.com',
    displayName: 'Kate — Eco Cleaning',
    bio: 'Green cleaning for homes with kids and pets.',
    avgRating: 4.8,
    totalJobs: 142,
    serviceRadiusKm: 16,
    isAvailable: true,
    dLat: -0.025,
    dLng: 0.018,
    services: [
      {
        categorySlug: 'cleaning',
        title: 'Eco home cleaning',
        description: 'Non-toxic products, pet-safe.',
        priceType: 'HOURLY',
        priceAmount: 37,
      },
    ],
  },
  {
    email: 'luis.handy@example.com',
    displayName: 'Luis — Mounting & TV Install',
    bio: 'TV wall mounting, shelves and curtain rails.',
    avgRating: 4.6,
    totalJobs: 99,
    serviceRadiusKm: 14,
    isAvailable: true,
    dLat: 0.014,
    dLng: 0.022,
    services: [
      {
        categorySlug: 'handyman',
        title: 'TV wall mounting',
        description: 'Securely mount your TV, cables tidied.',
        priceType: 'FIXED',
        priceAmount: 80,
      },
    ],
  },
];

async function main() {
  // GiST index for ST_DWithin radius search (db push can't model an index on an
  // Unsupported geography column, so create it here, idempotently).
  await prisma.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS provider_profile_geog_idx ON "ProviderProfile" USING GIST ("baseLocation")',
  );

  // Idempotent reseed for local dev.
  await prisma.providerService.deleteMany();
  await prisma.providerProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.serviceCategory.deleteMany();

  // Categories — parents first so children can reference them.
  const categoryIdBySlug = new Map<string, string>();
  for (const c of categories.filter((c) => !c.parentSlug)) {
    const created = await prisma.serviceCategory.create({
      data: { slug: c.slug, name: c.name },
    });
    categoryIdBySlug.set(c.slug, created.id);
  }
  for (const c of categories.filter((c) => c.parentSlug)) {
    const created = await prisma.serviceCategory.create({
      data: {
        slug: c.slug,
        name: c.name,
        parentId: categoryIdBySlug.get(c.parentSlug!) ?? null,
      },
    });
    categoryIdBySlug.set(c.slug, created.id);
  }

  // Providers + their services.
  for (const p of providers) {
    const lat = CENTER.lat + p.dLat;
    const lng = CENTER.lng + p.dLng;
    // Sample providers won't log in; give them a Better-Auth-shaped user row.
    const user = await prisma.user.create({
      data: {
        id: randomUUID(),
        name: p.displayName,
        email: p.email,
        emailVerified: true,
        role: 'PROVIDER',
      },
    });
    const profile = await prisma.providerProfile.create({
      data: {
        userId: user.id,
        displayName: p.displayName,
        bio: p.bio,
        avgRating: p.avgRating,
        totalJobs: p.totalJobs,
        serviceRadiusKm: p.serviceRadiusKm,
        isAvailable: p.isAvailable,
        lat,
        lng,
        services: {
          create: p.services.map((s) => ({
            categoryId: categoryIdBySlug.get(s.categorySlug)!,
            title: s.title,
            description: s.description,
            priceType: s.priceType,
            priceAmount: s.priceAmount,
            currency: 'USD',
          })),
        },
      },
    });

    // Populate the PostGIS geography column (Prisma can't write Unsupported).
    await prisma.$executeRaw`
      UPDATE "ProviderProfile"
      SET "baseLocation" = ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography
      WHERE "id" = ${profile.id}::uuid
    `;
  }

  const counts = {
    categories: await prisma.serviceCategory.count(),
    providers: await prisma.providerProfile.count(),
    services: await prisma.providerService.count(),
  };
  console.log('Seed complete:', counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
