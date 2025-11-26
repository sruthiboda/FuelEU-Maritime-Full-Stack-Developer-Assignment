import {
  BankingRepository,
  ComplianceRepository,
} from "../ports/repositories";
import { ValidationError } from "../../shared/errors";

type Input = {
  shipId: string;
  year: number;
  amount: number;
};

export class ApplyBankedSurplusUseCase {
  constructor(
    private readonly complianceRepo: ComplianceRepository,
    private readonly bankingRepo: BankingRepository,
  ) {}

  async execute({ shipId, year, amount }: Input) {
    const snapshot = await this.complianceRepo.getSnapshot(shipId, year);
    if (!snapshot) {
      throw new ValidationError("Compute compliance balance first");
    }

    const adjusted =
      (await this.complianceRepo.getAdjustedBalance(shipId, year)) ?? null;
    const currentCb = adjusted?.cbAfterPooling ?? snapshot.cbGco2eq;
    if (currentCb >= 0) {
      throw new ValidationError("No deficit to apply against");
    }

    const summary = await this.bankingRepo.getSummary(shipId, year);
    if (summary.available <= 0) {
      throw new ValidationError("No banked surplus available");
    }

    if (amount <= 0) {
      throw new ValidationError("Amount must be positive");
    }

    const maxApplicable = Math.min(summary.available, Math.abs(currentCb));
    if (amount > maxApplicable) {
      throw new ValidationError(
        `Amount exceeds what can be applied (${maxApplicable.toFixed(2)})`,
      );
    }

    await this.bankingRepo.createEntry({
      shipId,
      year,
      amountGco2eq: amount,
      kind: "DEBIT",
    });

    const refreshed = await this.bankingRepo.getSummary(shipId, year);

    return {
      cb_before: currentCb,
      applied: amount,
      cb_after: currentCb + amount,
      banking: refreshed,
    };
  }
}

