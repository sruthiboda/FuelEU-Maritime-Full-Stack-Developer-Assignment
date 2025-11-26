import { prisma } from "../../../infrastructure/db/client";
import { PoolRepository } from "../../../core/ports/repositories";
import {
  PoolCreationResult,
  PoolMemberAllocation,
} from "../../../core/domain/pooling";

export class PrismaPoolRepository implements PoolRepository {
  async createPool(
    year: number,
    members: PoolMemberAllocation[]
  ): Promise<PoolCreationResult> {
    const pool = await prisma.pool.create({
      data: {
        year,
        members: {
          createMany: {
            data: members.map((member: PoolMemberAllocation) => ({
              shipId: member.shipId,
              cbBefore: member.cbBefore,
              cbAfter: member.cbAfter,
            })),
          },
        },
      },
      include: { members: { orderBy: { shipId: "asc" } } },
    });

    const poolSum = members.reduce((sum, member) => sum + member.cbAfter, 0);

    return {
      poolId: pool.id,
      year: pool.year,
      poolSum,
      members: pool.members.map((member: (typeof pool.members)[number]) => ({
        shipId: member.shipId,
        cbBefore: member.cbBefore,
        cbAfter: member.cbAfter,
      })),
    };
  }

  async getLatestMemberRecord(shipId: string, year: number) {
    const member = await prisma.poolMember.findFirst({
      where: {
        shipId,
        pool: { year },
      },
      orderBy: { createdAt: "desc" },
      select: {
        shipId: true,
        cbBefore: true,
        cbAfter: true,
      },
    });
    return member ?? null;
  }
}
