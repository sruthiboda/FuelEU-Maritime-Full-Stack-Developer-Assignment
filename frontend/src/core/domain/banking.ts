export type BankingSummary = {
  shipId: string;
  year: number;
  totalBanked: number;
  totalApplied: number;
  available: number;
};

export type BankingRecord = {
  id: number;
  shipId: string;
  year: number;
  amountGco2eq: number;
  kind: "CREDIT" | "DEBIT";
  createdAt: string;
};

