import { Route, RouteFilters, RouteComparison } from "../domain/route";
import {
  ComplianceSnapshot,
  AdjustedCompliance,
} from "../domain/compliance";
import { BankingRecord, BankingSummary } from "../domain/banking";
import { PoolResponse } from "../domain/pooling";

export interface RouteApiPort {
  listRoutes(filters?: RouteFilters): Promise<Route[]>;
  setBaseline(routeId: string): Promise<void>;
  listComparisons(): Promise<RouteComparison[]>;
}

export interface ComplianceApiPort {
  getSnapshot(shipId: string, year: number): Promise<ComplianceSnapshot>;
  listAdjusted(year: number): Promise<AdjustedCompliance[]>;
}

export interface BankingApiPort {
  getSummary(shipId: string, year: number): Promise<BankingSummary>;
  listRecords(shipId: string, year: number): Promise<BankingRecord[]>;
  bankSurplus(payload: {
    shipId: string;
    year: number;
    amount: number;
  }): Promise<{
    cb_before: number;
    banked: number;
    cb_after: number;
  }>;
  applyBanked(payload: {
    shipId: string;
    year: number;
    amount: number;
  }): Promise<{
    cb_before: number;
    applied: number;
    cb_after: number;
  }>;
}

export interface PoolingApiPort {
  createPool(payload: { year: number; shipIds: string[] }): Promise<PoolResponse>;
}

