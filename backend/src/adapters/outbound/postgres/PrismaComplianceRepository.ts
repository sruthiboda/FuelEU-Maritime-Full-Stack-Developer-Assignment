import { prisma } from "../../../infrastructure/db/client";
import { ComplianceRepository } from "../../../core/ports/repositories";
import { ComplianceBalanceSnapshot } from "../../../core/domain/compliance";

type AdjustedBalance = {
  shipId: string;
  year: number;
  cbBase: number;
  cbAfterBanking: number;
  cbAfterPooling: number;
} | null;

export class PrismaComplianceRepository implements ComplianceRepository {
  upsertSnapshot(snapshot: ComplianceBalanceSnapshot): Promise<void> {
    return prisma.shipCompliance
      .upsert({
        where: {
          shipId_year: {
            shipId: snapshot.shipId,
            year: snapshot.year,
          },
        },
        update: {
          cbGco2eq: snapshot.cbGco2eq,
        },
        create: {
          shipId: snapshot.shipId,
          year: snapshot.year,
          cbGco2eq: snapshot.cbGco2eq,
        },
      })
      .then(() => undefined);
  }

  getSnapshot(
    shipId: string,
    year: number
  ): Promise<ComplianceBalanceSnapshot | null> {
    return prisma.shipCompliance.findUnique({
      where: { shipId_year: { shipId, year } },
    });
  }

  async getAdjustedBalance(
    shipId: string,
    year: number
  ): Promise<AdjustedBalance> {
    const snapshot = await this.getSnapshot(shipId, year);
    if (!snapshot) return null;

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

    const poolMember = await prisma.poolMember.findFirst({
      where: {
        shipId,
        pool: { year },
      },
      orderBy: { createdAt: "desc" },
      select: {
        cbBefore: true,
        cbAfter: true,
      },
    });

    const totalCredits = credits._sum.amountGco2eq ?? 0;
    const totalDebits = debits._sum.amountGco2eq ?? 0;
    const cbAfterBanking = snapshot.cbGco2eq - totalCredits + totalDebits;
    const poolDelta = poolMember ? poolMember.cbAfter - poolMember.cbBefore : 0;
    const cbAfterPooling = cbAfterBanking + poolDelta;

    return {
      shipId,
      year,
      cbBase: snapshot.cbGco2eq,
      cbAfterBanking,
      cbAfterPooling,
    };
  }

  async listAdjustedBalances(year: number) {
    const snapshots = await prisma.shipCompliance.findMany({
      where: { year },
      orderBy: { shipId: "asc" },
    });

    return Promise.all(
      snapshots.map((snapshot: (typeof snapshots)[number]) =>
        this.getAdjustedBalance(snapshot.shipId, year).then(
          (adjusted) =>
            adjusted ?? {
              shipId: snapshot.shipId,
              year,
              cbBase: snapshot.cbGco2eq,
              cbAfterBanking: snapshot.cbGco2eq,
              cbAfterPooling: snapshot.cbGco2eq,
            }
        )
      )
    );
  }
}
