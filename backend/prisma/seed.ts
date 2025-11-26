import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const routes = [
  {
    routeId: "R001",
    vesselType: "Container",
    fuelType: "HFO",
    year: 2024,
    ghgIntensity: 91.0,
    fuelConsumption: 5000,
    distance: 12_000,
    totalEmissions: 4_500,
    isBaseline: true,
  },
  {
    routeId: "R002",
    vesselType: "BulkCarrier",
    fuelType: "LNG",
    year: 2024,
    ghgIntensity: 88.0,
    fuelConsumption: 4_800,
    distance: 11_500,
    totalEmissions: 4_200,
    isBaseline: false,
  },
  {
    routeId: "R003",
    vesselType: "Tanker",
    fuelType: "MGO",
    year: 2024,
    ghgIntensity: 93.5,
    fuelConsumption: 5_100,
    distance: 12_500,
    totalEmissions: 4_700,
    isBaseline: false,
  },
  {
    routeId: "R004",
    vesselType: "RoRo",
    fuelType: "HFO",
    year: 2025,
    ghgIntensity: 89.2,
    fuelConsumption: 4_900,
    distance: 11_800,
    totalEmissions: 4_300,
    isBaseline: false,
  },
  {
    routeId: "R005",
    vesselType: "Container",
    fuelType: "LNG",
    year: 2025,
    ghgIntensity: 90.5,
    fuelConsumption: 4_950,
    distance: 11_900,
    totalEmissions: 4_400,
    isBaseline: false,
  },
];

async function main() {
  await Promise.all(
    routes.map((route) =>
      prisma.route.upsert({
        where: { routeId: route.routeId },
        update: route,
        create: route,
      })
    )
  );

  console.log("Seeded routes table.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
