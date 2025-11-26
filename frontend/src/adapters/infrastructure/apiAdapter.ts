import {
  BankingApiPort,
  ComplianceApiPort,
  PoolingApiPort,
  RouteApiPort,
} from "../../core/ports/api";
import { httpGet, httpPost } from "./httpClient";
import { Route, RouteFilters, RouteComparison } from "../../core/domain/route";
import { AdjustedCompliance, ComplianceSnapshot } from "../../core/domain/compliance";
import { BankingRecord, BankingSummary } from "../../core/domain/banking";
import { PoolResponse } from "../../core/domain/pooling";

class RouteApi implements RouteApiPort {
  listRoutes(filters?: RouteFilters): Promise<Route[]> {
    return httpGet<Route[]>("/routes", filters);
  }

  setBaseline(routeId: string): Promise<void> {
    return httpPost<void>(`/routes/${routeId}/baseline`);
  }

  async listComparisons(): Promise<RouteComparison[]> {
    const response = await httpGet<{ data: RouteComparison[] }>(
      "/routes/comparison",
    );
    return response.data;
  }
}

class ComplianceApi implements ComplianceApiPort {
  getSnapshot(shipId: string, year: number): Promise<ComplianceSnapshot> {
    return httpGet<ComplianceSnapshot>("/compliance/cb", { shipId, year });
  }

  async listAdjusted(year: number): Promise<AdjustedCompliance[]> {
    const response = await httpGet<{ data: AdjustedCompliance[] }>(
      "/compliance/adjusted-cb",
      { year },
    );
    return response.data;
  }
}

class BankingApi implements BankingApiPort {
  private async fetchRecords(shipId: string, year: number) {
    return httpGet<{ summary: BankingSummary; records: BankingRecord[] }>(
      "/banking/records",
      { shipId, year },
    );
  }

  async getSummary(shipId: string, year: number): Promise<BankingSummary> {
    const res = await this.fetchRecords(shipId, year);
    return res.summary;
  }

  async listRecords(shipId: string, year: number): Promise<BankingRecord[]> {
    const res = await this.fetchRecords(shipId, year);
    return res.records;
  }

  bankSurplus(payload: {
    shipId: string;
    year: number;
    amount: number;
  }) {
    return httpPost("/banking/bank", payload);
  }

  applyBanked(payload: {
    shipId: string;
    year: number;
    amount: number;
  }) {
    return httpPost("/banking/apply", payload);
  }
}

class PoolingApi implements PoolingApiPort {
  createPool(payload: { year: number; shipIds: string[] }): Promise<PoolResponse> {
    return httpPost("/pools", payload);
  }
}

export const apiAdapters = {
  routes: new RouteApi(),
  compliance: new ComplianceApi(),
  banking: new BankingApi(),
  pooling: new PoolingApi(),
};

