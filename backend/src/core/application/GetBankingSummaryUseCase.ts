import { BankingRepository } from "../ports/repositories";

export class GetBankingSummaryUseCase {
  constructor(private readonly bankingRepo: BankingRepository) {}

  async execute(shipId: string, year: number) {
    return this.bankingRepo.getSummary(shipId, year);
  }
}

