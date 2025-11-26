import express from "express";
import cors from "cors";
import { routesRouter } from "../../adapters/inbound/http/routesRouter";
import { complianceRouter } from "../../adapters/inbound/http/complianceRouter";
import { bankingRouter } from "../../adapters/inbound/http/bankingRouter";
import { poolingRouter } from "../../adapters/inbound/http/poolingRouter";
import { errorMiddleware } from "../../shared/http";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use("/routes", routesRouter);
app.use("/compliance", complianceRouter);
app.use("/banking", bankingRouter);
app.use("/pools", poolingRouter);

app.use(errorMiddleware);

const port = Number(process.env.PORT ?? 4000);

if (require.main === module) {
  app.listen(port, () => {
    console.log(`FuelEU backend listening on port ${port}`);
  });
}

