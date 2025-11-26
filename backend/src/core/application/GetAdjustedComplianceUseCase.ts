import { ComplianceRepository } from "../ports/repositories";

export class GetAdjustedComplianceUseCase {
  constructor(private readonly complianceRepo: ComplianceRepository) {}

  async execute(year: number) {
    return this.complianceRepo.listAdjustedBalances(year);
  }
}

