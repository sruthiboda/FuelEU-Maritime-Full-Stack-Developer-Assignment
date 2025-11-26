export type ComplianceSnapshot = {
  shipId: string;
  year: number;
  cbGco2eq: number;
};

export type AdjustedCompliance = {
  shipId: string;
  cbBase: number;
  cbAfterBanking: number;
  cbAfterPooling: number;
};

