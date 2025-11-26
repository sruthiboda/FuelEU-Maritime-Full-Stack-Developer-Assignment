import { RouteRepository } from "../ports/repositories";
import { RouteComparison } from "../domain/route";

export class GetRouteComparisonUseCase {
  constructor(private readonly routeRepo: RouteRepository) {}

  async execute(): Promise<RouteComparison[]> {
    return this.routeRepo.listComparison();
  }
}

