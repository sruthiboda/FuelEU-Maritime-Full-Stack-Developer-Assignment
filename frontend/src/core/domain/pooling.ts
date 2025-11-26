export type PoolMember = {
  shipId: string;
  cbBefore: number;
  cbAfter: number;
};

export type PoolResponse = {
  poolId: number;
  year: number;
  poolSum: number;
  members: PoolMember[];
};

