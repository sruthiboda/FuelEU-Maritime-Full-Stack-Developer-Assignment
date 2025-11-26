import { ComplianceRepository, PoolRepository } from "../ports/repositories";
import {
  PoolMemberAllocation,
  PoolCreationResult,
} from "../domain/pooling";
import { ValidationError } from "../../shared/errors";

type Input = {
  year: number;
  shipIds: string[];
};

export class CreatePoolUseCase {
  constructor(
    private readonly complianceRepo: ComplianceRepository,
    private readonly poolRepo: PoolRepository,
  ) {}

  async execute({ year, shipIds }: Input): Promise<PoolCreationResult> {
    if (!shipIds.length) {
      throw new ValidationError("At least one ship is required for pooling");
    }

    const snapshots = await Promise.all(
      shipIds.map((shipId) => this.complianceRepo.getSnapshot(shipId, year)),
    );

    const missing = snapshots
      .map((snapshot, index) => (!snapshot ? shipIds[index] : null))
      .filter(Boolean) as string[];

    if (missing.length) {
      throw new ValidationError(
        `Missing compliance balance for ships: ${missing.join(", ")}`,
      );
    }

    const adjustedBalances = await Promise.all(
      shipIds.map((shipId) =>
        this.complianceRepo.getAdjustedBalance(shipId, year),
      ),
    );

    const members: PoolMemberAllocation[] = snapshots.map((snapshot, index) => {
      const adjusted = adjustedBalances[index];
      const cbBefore = adjusted?.cbAfterPooling ?? snapshot!.cbGco2eq;
      return {
        shipId: snapshot!.shipId,
        cbBefore,
        cbAfter: cbBefore,
      };
    });

    const poolSum = members.reduce((sum, member) => sum + member.cbBefore, 0);
    if (poolSum < 0) {
      throw new ValidationError("Pool must be non-negative in aggregate");
    }

    const deficits = members
      .filter((member) => member.cbBefore < 0)
      .sort((a, b) => a.cbBefore - b.cbBefore);
    const surpluses = members
      .filter((member) => member.cbBefore > 0)
      .sort((a, b) => b.cbBefore - a.cbBefore);

    for (const deficit of deficits) {
      let need = Math.abs(deficit.cbBefore);
      for (const donor of surpluses) {
        if (donor.cbAfter <= 0 || need <= 0) continue;
        const transfer = Math.min(donor.cbAfter, need);
        donor.cbAfter -= transfer;
        deficit.cbAfter += transfer;
        need -= transfer;
      }

      if (need > 0) {
        throw new ValidationError(
          `Insufficient surplus to cover deficit for ${deficit.shipId}`,
        );
      }
    }

    return this.poolRepo.createPool(year, members);
  }
}

