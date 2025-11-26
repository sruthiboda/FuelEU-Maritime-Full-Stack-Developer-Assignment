import { describe, it, expect, vi, beforeAll } from "vitest";
import request from "supertest";

vi.mock("../../../infrastructure/server/container", () => {
  const useCases = {
    listRoutes: { execute: vi.fn().mockResolvedValue([{ routeId: "R001" }]) },
    setBaseline: { execute: vi.fn().mockResolvedValue(undefined) },
    getComparison: { execute: vi.fn().mockResolvedValue([]) },
    computeCompliance: { execute: vi.fn() },
    getCompliance: {
      execute: vi.fn().mockResolvedValue({ shipId: "R001", year: 2024, cbGco2eq: 100 }),
    },
    getBankingSummary: {
      execute: vi.fn().mockResolvedValue({
        shipId: "R001",
        year: 2024,
        totalBanked: 0,
        totalApplied: 0,
        available: 0,
      }),
    },
    bankSurplus: {
      execute: vi.fn().mockResolvedValue({
        cb_before: 100,
        banked: 10,
        cb_after: 90,
      }),
    },
    applyBanked: {
      execute: vi.fn().mockResolvedValue({
        cb_before: -50,
        applied: 20,
        cb_after: -30,
      }),
    },
    getAdjustedCompliance: {
      execute: vi
        .fn()
        .mockResolvedValue([
          { shipId: "R001", cbBase: 100, cbAfterBanking: 80, cbAfterPooling: 70 },
        ]),
    },
    createPool: {
      execute: vi.fn().mockResolvedValue({
        poolId: 1,
        year: 2025,
        poolSum: 0,
        members: [],
      }),
    },
  };

  const repositories = {
    bankingRepo: {
      listEntries: vi.fn().mockResolvedValue([]),
    },
  };

  return { container: { useCases, repositories } };
});

import { app } from "../../../infrastructure/server/index";

describe("HTTP integration (mocked)", () => {
  beforeAll(() => {
    // ensure mock is in place
  });

  it("returns routes list", async () => {
    const res = await request(app).get("/routes");
    expect(res.status).toBe(200);
    expect(res.body[0].routeId).toBe("R001");
  });

  it("banks surplus", async () => {
    const res = await request(app)
      .post("/banking/bank")
      .send({ shipId: "R001", year: 2024, amount: 10 });
    expect(res.status).toBe(200);
    expect(res.body.cb_after).toBe(90);
  });

  it("creates pool", async () => {
    const res = await request(app)
      .post("/pools")
      .send({ year: 2025, shipIds: ["R001"] });
    expect(res.status).toBe(200);
    expect(res.body.poolId).toBe(1);
  });
});

