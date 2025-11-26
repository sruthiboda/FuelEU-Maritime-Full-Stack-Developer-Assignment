import { ComplianceRepository } from "../ports/repositories";
import { ComputeComplianceBalanceUseCase } from "./ComputeComplianceBalanceUseCase";

type Input = {
  shipId: string;
  year: number;
};

export class GetComplianceBalanceUseCase {
  constructor(
    private readonly complianceRepo: ComplianceRepository,
    private readonly computeUseCase: ComputeComplianceBalanceUseCase,
  ) {}

  async execute(input: Input) {
    const existing = await this.complianceRepo.getSnapshot(
      input.shipId,
      input.year,
    );
    if (existing) {
      return existing;
    }

    return this.computeUseCase.execute(input);
  }
}

