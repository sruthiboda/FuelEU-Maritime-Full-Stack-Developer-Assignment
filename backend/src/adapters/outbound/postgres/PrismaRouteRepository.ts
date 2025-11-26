import { Prisma } from "@prisma/client";
import { prisma } from "../../../infrastructure/db/client";
import { RouteRepository } from "../../../core/ports/repositories";
import {
  Route,
  RouteFilters,
  RouteComparison,
} from "../../../core/domain/route";
import { TARGET_INTENSITY_2025 } from "../../../shared/constants";
import { NotFoundError } from "../../../shared/errors";

export class PrismaRouteRepository implements RouteRepository {
  async list(filters?: RouteFilters): Promise<Route[]> {
    const where: Prisma.RouteWhereInput = {};
    if (filters?.vesselType) {
      where.vesselType = filters.vesselType;
    }
    if (filters?.fuelType) {
      where.fuelType = filters.fuelType;
    }
    if (typeof filters?.year === "number") {
      where.year = filters.year;
    }

    return prisma.route.findMany({
      where,
      orderBy: { routeId: "asc" },
    });
  }

  findByRouteId(routeId: string): Promise<Route | null> {
    return prisma.route.findUnique({ where: { routeId } });
  }

  async setBaseline(routeId: string): Promise<void> {
    await prisma.$transaction([
      prisma.route.updateMany({
        where: { isBaseline: true },
        data: { isBaseline: false },
      }),
      prisma.route.update({
        where: { routeId },
        data: { isBaseline: true },
      }),
    ]);
  }

  getBaseline(): Promise<Route | null> {
    return prisma.route.findFirst({
      where: { isBaseline: true },
      orderBy: { updatedAt: "desc" },
    });
  }

  async listComparison(): Promise<RouteComparison[]> {
    const baseline = await this.getBaseline();
    if (!baseline) {
      throw new NotFoundError("Baseline route has not been set");
    }

    const comparisons = await prisma.route.findMany({
      where: { id: { not: baseline.id }, year: baseline.year },
      orderBy: { routeId: "asc" },
    });

    return comparisons.map((route: (typeof comparisons)[number]) => {
      const percentDiff =
        (route.ghgIntensity / baseline.ghgIntensity - 1) * 100;
      const compliant = route.ghgIntensity <= TARGET_INTENSITY_2025;

      return {
        routeId: route.routeId,
        baselineIntensity: baseline.ghgIntensity,
        comparisonIntensity: route.ghgIntensity,
        percentDiff,
        compliant,
      };
    });
  }
}
