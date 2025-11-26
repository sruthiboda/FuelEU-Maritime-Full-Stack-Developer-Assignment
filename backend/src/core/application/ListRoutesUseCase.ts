import { Route, RouteFilters } from "../domain/route";
import { RouteRepository } from "../ports/repositories";

export class ListRoutesUseCase {
  constructor(private readonly routeRepo: RouteRepository) {}

  async execute(filters?: RouteFilters): Promise<Route[]> {
    return this.routeRepo.list(filters);
  }
}
