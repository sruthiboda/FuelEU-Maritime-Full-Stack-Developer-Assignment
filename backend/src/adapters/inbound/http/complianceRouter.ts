import { Router } from "express";
import { z } from "zod";
import { container } from "../../../infrastructure/server/container";

const cbQuerySchema = z.object({
  shipId: z.string().min(1),
  year: z.coerce.number().int(),
});

const adjustedSchema = z.object({
  year: z.coerce.number().int(),
});

export const complianceRouter = Router();

complianceRouter.get("/cb", async (req, res, next) => {
  try {
    const { shipId, year } = cbQuerySchema.parse(req.query);
    const snapshot = await container.useCases.getCompliance.execute({
      shipId,
      year,
    });
    res.json(snapshot);
  } catch (error) {
    next(error);
  }
});

complianceRouter.get("/adjusted-cb", async (req, res, next) => {
  try {
    const { year } = adjustedSchema.parse(req.query);
    const result =
      await container.useCases.getAdjustedCompliance.execute(year);
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
});

