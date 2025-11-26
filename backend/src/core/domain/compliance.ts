import {
  ENERGY_DENSITY_MJ_PER_TON,
  TARGET_INTENSITY_2025,
} from "../../shared/constants";

export type ComplianceBalanceSnapshot = {
  shipId: string;
  year: number;
  cbGco2eq: number;
  createdAt?: Date;
  updatedAt?: Date;
};

export const computeEnergyInScope = (fuelConsumptionTons: number): number =>
  fuelConsumptionTons * ENERGY_DENSITY_MJ_PER_TON;

export const computeComplianceBalance = ({
  targetIntensity = TARGET_INTENSITY_2025,
  actualIntensity,
  fuelConsumptionTons,
}: {
  targetIntensity?: number;
  actualIntensity: number;
  fuelConsumptionTons: number;
}): number => {
  const energyInScope = computeEnergyInScope(fuelConsumptionTons);
  return (targetIntensity - actualIntensity) * energyInScope;
};

