import { prisma } from "../../../infrastructure/db/client";
import { BankingRepository } from "../../../core/ports/repositories";
import { BankingRecord, BankingSummary } from "../../../core/domain/banking";

export class PrismaBankingRepository implements BankingRepository {
  createEntry(entry: {
    shipId: string;
    year: number;
    amountGco2eq: number;
    kind: "CREDIT" | "DEBIT";
  }): Promise<BankingRecord> {
    return prisma.bankEntry.create({ data: entry });
  }

  async getSummary(shipId: string, year: number): Promise<BankingSummary> {
    const [credits, debits] = await Promise.all([
      prisma.bankEntry.aggregate({
        _sum: { amountGco2eq: true },
        where: { shipId, year, kind: "CREDIT" },
      }),
      prisma.bankEntry.aggregate({
        _sum: { amountGco2eq: true },
        where: { shipId, year, kind: "DEBIT" },
      }),
    ]);

    const totalBanked = credits._sum.amountGco2eq ?? 0;
    const totalApplied = debits._sum.amountGco2eq ?? 0;
    const available = totalBanked - totalApplied;

    return {
      shipId,
      year,
      totalBanked,
      totalApplied,
      available,
    };
  }

  listEntries(shipId: string, year: number): Promise<BankingRecord[]> {
    return prisma.bankEntry.findMany({
      where: { shipId, year },
      orderBy: { createdAt: "desc" },
    });
  }
}

