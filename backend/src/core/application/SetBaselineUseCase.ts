import { NotFoundError } from "../../shared/errors";
import { RouteRepository } from "../ports/repositories";

export class SetBaselineUseCase {
  constructor(private readonly routeRepo: RouteRepository) {}

  async execute(routeId: string): Promise<void> {
    const route = await this.routeRepo.findByRouteId(routeId);
    if (!route) {
      throw new NotFoundError(`Route ${routeId} not found`);
    }

    await this.routeRepo.setBaseline(routeId);
  }
}

