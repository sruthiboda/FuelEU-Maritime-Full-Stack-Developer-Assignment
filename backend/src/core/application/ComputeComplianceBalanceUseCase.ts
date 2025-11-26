import {
  computeComplianceBalance,
  ComplianceBalanceSnapshot,
} from "../domain/compliance";
import {
  ComplianceRepository,
  RouteRepository,
} from "../ports/repositories";
import { NotFoundError, ValidationError } from "../../shared/errors";

type Input = {
  shipId: string;
  year: number;
};

export class ComputeComplianceBalanceUseCase {
  constructor(
    private readonly routeRepo: RouteRepository,
    private readonly complianceRepo: ComplianceRepository,
  ) {}

  async execute({ shipId, year }: Input): Promise<ComplianceBalanceSnapshot> {
    const route = await this.routeRepo.findByRouteId(shipId);
    if (!route || route.year !== year) {
      throw new NotFoundError(
        `No route data available for ship ${shipId} in ${year}`,
      );
    }

    if (route.fuelConsumption <= 0) {
      throw new ValidationError("Fuel consumption must be positive");
    }

    const cbGco2eq = computeComplianceBalance({
      actualIntensity: route.ghgIntensity,
      fuelConsumptionTons: route.fuelConsumption,
    });

    const snapshot: ComplianceBalanceSnapshot = {
      shipId,
      year,
      cbGco2eq,
    };
    await this.complianceRepo.upsertSnapshot(snapshot);

    return snapshot;
  }
}

