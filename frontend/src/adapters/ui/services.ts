import { apiAdapters } from "../infrastructure/apiAdapter";
import { RouteService } from "../../core/application/RouteService";
import { ComplianceService } from "../../core/application/ComplianceService";
import { BankingService } from "../../core/application/BankingService";
import { PoolingService } from "../../core/application/PoolingService";

export const services = {
  routes: new RouteService(apiAdapters.routes),
  compliance: new ComplianceService(apiAdapters.compliance),
  banking: new BankingService(apiAdapters.banking),
  pooling: new PoolingService(apiAdapters.pooling),
};

