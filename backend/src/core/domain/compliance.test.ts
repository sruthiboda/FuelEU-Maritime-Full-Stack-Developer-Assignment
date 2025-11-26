import { describe, it, expect } from "vitest";
import {
  computeEnergyInScope,
  computeComplianceBalance,
} from "./compliance";

describe("compliance domain", () => {
  it("computes energy in scope", () => {
    expect(computeEnergyInScope(5)).toBe(205000);
  });

  it("computes compliance balance", () => {
    const cb = computeComplianceBalance({
      actualIntensity: 90,
      fuelConsumptionTons: 10,
    });
    expect(cb).toBeCloseTo((-0.6632) * 410000);
  });
});

