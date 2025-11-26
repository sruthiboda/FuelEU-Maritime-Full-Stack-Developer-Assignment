import { Route, RouteComparison, RouteFilters } from "../domain/route";
import { RouteApiPort } from "../ports/api";

export class RouteService {
  constructor(private readonly port: RouteApiPort) {}

  list(filters?: RouteFilters): Promise<Route[]> {
    return this.port.listRoutes(filters);
  }

  setBaseline(routeId: string): Promise<void> {
    return this.port.setBaseline(routeId);
  }

  listComparisons(): Promise<RouteComparison[]> {
    return this.port.listComparisons();
  }
}

