export type PoolMemberAllocation = {
  shipId: string;
  cbBefore: number;
  cbAfter: number;
};

export type PoolCreationResult = {
  poolId: number;
  year: number;
  members: PoolMemberAllocation[];
  poolSum: number;
};

export const validatePool = (members: PoolMemberAllocation[]): void => {
  const poolSum = members.reduce((sum, member) => sum + member.cbBefore, 0);
  if (poolSum < 0) {
    throw new Error("Pool must have non-negative combined compliance balance.");
  }

  for (const member of members) {
    if (member.cbBefore >= 0 && member.cbAfter < 0) {
      throw new Error(
        `Surplus ship ${member.shipId} cannot exit the pool with a deficit.`,
      );
    }

    if (member.cbBefore < 0 && member.cbAfter < member.cbBefore) {
      throw new Error(
        `Deficit ship ${member.shipId} cannot exit the pool worse off.`,
      );
    }
  }
};

