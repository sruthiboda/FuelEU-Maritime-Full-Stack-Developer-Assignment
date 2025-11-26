import { describe, it, expect, vi, beforeEach } from "vitest";
import { BankSurplusUseCase } from "./BankSurplusUseCase";
import { ApplyBankedSurplusUseCase } from "./ApplyBankedSurplusUseCase";
import {
  ComplianceRepository,
  BankingRepository,
} from "../ports/repositories";

describe("Banking use cases", () => {
  let complianceRepo: ComplianceRepository;
  let bankingRepo: BankingRepository;

  beforeEach(() => {
    complianceRepo = {
      upsertSnapshot: vi.fn(),
      getSnapshot: vi.fn(),
      getAdjustedBalance: vi.fn(),
      listAdjustedBalances: vi.fn(),
    } as unknown as ComplianceRepository;

    bankingRepo = {
      createEntry: vi.fn(),
      getSummary: vi.fn(),
      listEntries: vi.fn(),
    } as unknown as BankingRepository;
  });

  it("banks surplus when sufficient balance exists", async () => {
    (complianceRepo.getSnapshot as any).mockResolvedValue({
      shipId: "R001",
      year: 2024,
      cbGco2eq: 1000,
    });
    (complianceRepo.getAdjustedBalance as any).mockResolvedValue({
        shipId: "R001",
        year: 2024,
        cbBase: 1000,
        cbAfterBanking: 800,
        cbAfterPooling: 800,
      });

    (bankingRepo.createEntry as any).mockResolvedValue({});
    (bankingRepo.getSummary as any).mockResolvedValue({
      shipId: "R001",
      year: 2024,
      totalBanked: 200,
      totalApplied: 0,
      available: 200,
    });

    const useCase = new BankSurplusUseCase(complianceRepo, bankingRepo);
    const result = await useCase.execute({ shipId: "R001", year: 2024, amount: 200 });

    expect(result.cb_before).toBe(800);
    expect(result.cb_after).toBe(600);
    expect(bankingRepo.createEntry).toHaveBeenCalledWith({
      shipId: "R001",
      year: 2024,
      amountGco2eq: 200,
      kind: "CREDIT",
    });
  });

  it("applies banked surplus to deficits", async () => {
    (complianceRepo.getSnapshot as any).mockResolvedValue({
      shipId: "R002",
      year: 2024,
      cbGco2eq: -500,
    });
    (complianceRepo.getAdjustedBalance as any).mockResolvedValue({
        shipId: "R002",
        year: 2024,
        cbBase: -500,
        cbAfterBanking: -500,
        cbAfterPooling: -400,
      });
    (bankingRepo.getSummary as any).mockResolvedValue({
      shipId: "R002",
      year: 2024,
      totalBanked: 300,
      totalApplied: 50,
      available: 250,
    });
    (bankingRepo.createEntry as any).mockResolvedValue({});

    const useCase = new ApplyBankedSurplusUseCase(
      complianceRepo,
      bankingRepo,
    );
    const result = await useCase.execute({
      shipId: "R002",
      year: 2024,
      amount: 200,
    });

    expect(result.cb_before).toBe(-400);
    expect(result.cb_after).toBe(-200);
    expect(bankingRepo.createEntry).toHaveBeenCalledWith({
      shipId: "R002",
      year: 2024,
      amountGco2eq: 200,
      kind: "DEBIT",
    });
  });
});

