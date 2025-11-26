import { Router } from "express";
import { z } from "zod";
import { container } from "../../../infrastructure/server/container";

const querySchema = z.object({
  shipId: z.string().min(1),
  year: z.coerce.number().int(),
});

const payloadSchema = z.object({
  shipId: z.string().min(1),
  year: z.coerce.number().int(),
  amount: z.coerce.number().positive(),
});

export const bankingRouter = Router();

bankingRouter.get("/records", async (req, res, next) => {
  try {
    const { shipId, year } = querySchema.parse(req.query);
    const [summary, records] = await Promise.all([
      container.useCases.getBankingSummary.execute(shipId, year),
      container.repositories.bankingRepo.listEntries(shipId, year),
    ]);
    res.json({ summary, records });
  } catch (error) {
    next(error);
  }
});

bankingRouter.post("/bank", async (req, res, next) => {
  try {
    const payload = payloadSchema.parse(req.body);
    const result = await container.useCases.bankSurplus.execute(payload);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

bankingRouter.post("/apply", async (req, res, next) => {
  try {
    const payload = payloadSchema.parse(req.body);
    const result = await container.useCases.applyBanked.execute(payload);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

