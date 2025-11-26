import { Route, RouteFilters, RouteComparison } from "../domain/route";
import { ComplianceBalanceSnapshot } from "../domain/compliance";
import { BankingRecord, BankingSummary } from "../domain/banking";
import { PoolCreationResult, PoolMemberAllocation } from "../domain/pooling";

export interface RouteRepository {
  list(filters?: RouteFilters): Promise<Route[]>;
  findByRouteId(routeId: string): Promise<Route | null>;
  setBaseline(routeId: string): Promise<void>;
  getBaseline(): Promise<Route | null>;
  listComparison(): Promise<RouteComparison[]>;
}

export interface ComplianceRepository {
  upsertSnapshot(snapshot: ComplianceBalanceSnapshot): Promise<void>;
  getSnapshot(
    shipId: string,
    year: number,
  ): Promise<ComplianceBalanceSnapshot | null>;
  getAdjustedBalance(
    shipId: string,
    year: number,
  ): Promise<{
    shipId: string;
    year: number;
    cbBase: number;
    cbAfterBanking: number;
    cbAfterPooling: number;
  } | null>;
  listAdjustedBalances(year: number): Promise<
    Array<{
      shipId: string;
      cbBase: number;
      cbAfterBanking: number;
      cbAfterPooling: number;
    }>
  >;
}

export interface BankingRepository {
  createEntry(entry: {
    shipId: string;
    year: number;
    amountGco2eq: number;
    kind: "CREDIT" | "DEBIT";
  }): Promise<BankingRecord>;
  getSummary(shipId: string, year: number): Promise<BankingSummary>;
  listEntries(shipId: string, year: number): Promise<BankingRecord[]>;
}

export interface PoolRepository {
  createPool(
    year: number,
    members: PoolMemberAllocation[],
  ): Promise<PoolCreationResult>;
  getLatestMemberRecord(
    shipId: string,
    year: number,
  ): Promise<PoolMemberAllocation | null>;
}

