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

export class BankSurplusUseCase {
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
    if (currentCb <= 0) {
      throw new ValidationError("No positive compliance balance available");
    }

    if (amount <= 0 || amount > currentCb) {
      throw new ValidationError(
        `Amount must be positive and cannot exceed ${currentCb.toFixed(2)}`,
      );
    }

    await this.bankingRepo.createEntry({
      shipId,
      year,
      amountGco2eq: amount,
      kind: "CREDIT",
    });

    const summary = await this.bankingRepo.getSummary(shipId, year);

    return {
      cb_before: currentCb,
      banked: amount,
      cb_after: currentCb - amount,
      banking: summary,
    };
  }
}

