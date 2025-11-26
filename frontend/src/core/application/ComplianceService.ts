import {
  AdjustedCompliance,
  ComplianceSnapshot,
} from "../domain/compliance";
import { ComplianceApiPort } from "../ports/api";

export class ComplianceService {
  constructor(private readonly port: ComplianceApiPort) {}

  getSnapshot(shipId: string, year: number): Promise<ComplianceSnapshot> {
    return this.port.getSnapshot(shipId, year);
  }

  listAdjusted(year: number): Promise<AdjustedCompliance[]> {
    return this.port.listAdjusted(year);
  }
}

