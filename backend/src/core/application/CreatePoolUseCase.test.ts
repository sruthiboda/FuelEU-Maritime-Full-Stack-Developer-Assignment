import { describe, it, expect, vi } from "vitest";
import { CreatePoolUseCase } from "./CreatePoolUseCase";
import {
  ComplianceRepository,
  PoolRepository,
} from "../ports/repositories";

describe("CreatePoolUseCase", () => {
  const buildComplianceRepo = () =>
    ({
      upsertSnapshot: vi.fn(),
      getSnapshot: vi.fn(),
      getAdjustedBalance: vi.fn(),
      listAdjustedBalances: vi.fn(),
    }) as unknown as ComplianceRepository;

  const buildPoolRepo = () =>
    ({
      createPool: vi.fn(),
      getLatestMemberRecord: vi.fn(),
    }) as unknown as PoolRepository;

  it("reallocates surplus to deficits greedily", async () => {
    const complianceRepo = buildComplianceRepo();
    const poolRepo = buildPoolRepo();
    (complianceRepo.getSnapshot as any)
      .mockResolvedValueOnce({ shipId: "A", year: 2025, cbGco2eq: 500 })
      .mockResolvedValueOnce({ shipId: "B", year: 2025, cbGco2eq: -200 })
      .mockResolvedValueOnce({ shipId: "C", year: 2025, cbGco2eq: -100 });

    (complianceRepo.getAdjustedBalance as any)
      .mockResolvedValueOnce({
        shipId: "A",
        year: 2025,
        cbBase: 500,
        cbAfterBanking: 500,
        cbAfterPooling: 500,
      })
      .mockResolvedValueOnce({
        shipId: "B",
        year: 2025,
        cbBase: -200,
        cbAfterBanking: -200,
        cbAfterPooling: -200,
      })
      .mockResolvedValueOnce({
        shipId: "C",
        year: 2025,
        cbBase: -100,
        cbAfterBanking: -100,
        cbAfterPooling: -100,
      });

    (poolRepo.createPool as any).mockImplementation(
      async (_year: number, members: any[]) => ({
        poolId: 1,
        year: 2025,
        poolSum: members.reduce((sum, m) => sum + m.cbAfter, 0),
        members,
      }),
    );

    const useCase = new CreatePoolUseCase(complianceRepo, poolRepo);
    const result = await useCase.execute({
      year: 2025,
      shipIds: ["A", "B", "C"],
    });

    const donor = result.members.find((m) => m.shipId === "A");
    const deficitB = result.members.find((m) => m.shipId === "B");
    const deficitC = result.members.find((m) => m.shipId === "C");

    expect(donor?.cbAfter).toBe(200);
    expect(deficitB?.cbAfter).toBe(0);
    expect(deficitC?.cbAfter).toBe(0);
    expect(result.poolSum).toBe(200);
  });
});

