import { PrismaRouteRepository } from "../../adapters/outbound/postgres/PrismaRouteRepository";
import { PrismaComplianceRepository } from "../../adapters/outbound/postgres/PrismaComplianceRepository";
import { PrismaBankingRepository } from "../../adapters/outbound/postgres/PrismaBankingRepository";
import { PrismaPoolRepository } from "../../adapters/outbound/postgres/PrismaPoolRepository";
import { ListRoutesUseCase } from "../../core/application/ListRoutesUseCase";
import { SetBaselineUseCase } from "../../core/application/SetBaselineUseCase";
import { GetRouteComparisonUseCase } from "../../core/application/GetRouteComparisonUseCase";
import { ComputeComplianceBalanceUseCase } from "../../core/application/ComputeComplianceBalanceUseCase";
import { GetComplianceBalanceUseCase } from "../../core/application/GetComplianceBalanceUseCase";
import { GetBankingSummaryUseCase } from "../../core/application/GetBankingSummaryUseCase";
import { BankSurplusUseCase } from "../../core/application/BankSurplusUseCase";
import { ApplyBankedSurplusUseCase } from "../../core/application/ApplyBankedSurplusUseCase";
import { GetAdjustedComplianceUseCase } from "../../core/application/GetAdjustedComplianceUseCase";
import { CreatePoolUseCase } from "../../core/application/CreatePoolUseCase";

const routeRepo = new PrismaRouteRepository();
const complianceRepo = new PrismaComplianceRepository();
const bankingRepo = new PrismaBankingRepository();
const poolRepo = new PrismaPoolRepository();

const computeCompliance = new ComputeComplianceBalanceUseCase(
  routeRepo,
  complianceRepo,
);

export const container = {
  repositories: {
    routeRepo,
    complianceRepo,
    bankingRepo,
    poolRepo,
  },
  useCases: {
    listRoutes: new ListRoutesUseCase(routeRepo),
    setBaseline: new SetBaselineUseCase(routeRepo),
    getComparison: new GetRouteComparisonUseCase(routeRepo),
    computeCompliance,
    getCompliance: new GetComplianceBalanceUseCase(
      complianceRepo,
      computeCompliance,
    ),
    getBankingSummary: new GetBankingSummaryUseCase(bankingRepo),
    bankSurplus: new BankSurplusUseCase(complianceRepo, bankingRepo),
    applyBanked: new ApplyBankedSurplusUseCase(complianceRepo, bankingRepo),
    getAdjustedCompliance: new GetAdjustedComplianceUseCase(complianceRepo),
    createPool: new CreatePoolUseCase(complianceRepo, poolRepo),
  },
};

