export type Route = {
  id: number;
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  distance: number;
  totalEmissions: number;
  isBaseline: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type RouteFilters = {
  vesselType?: string | undefined;
  fuelType?: string | undefined;
  year?: number | undefined;
};

export type RouteComparison = {
  routeId: string;
  baselineIntensity: number;
  comparisonIntensity: number;
  percentDiff: number;
  compliant: boolean;
};
