import { BankingApiPort } from "../ports/api";
import { BankingRecord, BankingSummary } from "../domain/banking";

export class BankingService {
  constructor(private readonly port: BankingApiPort) {}

  getSummary(shipId: string, year: number): Promise<BankingSummary> {
    return this.port.getSummary(shipId, year);
  }

  listRecords(shipId: string, year: number): Promise<BankingRecord[]> {
    return this.port.listRecords(shipId, year);
  }

  bankSurplus(shipId: string, year: number, amount: number) {
    return this.port.bankSurplus({ shipId, year, amount });
  }

  applyBanked(shipId: string, year: number, amount: number) {
    return this.port.applyBanked({ shipId, year, amount });
  }
}

