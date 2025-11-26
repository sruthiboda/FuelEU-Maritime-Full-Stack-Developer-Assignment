import { Router } from "express";
import { z } from "zod";
import { container } from "../../../infrastructure/server/container";

const payloadSchema = z.object({
  year: z.coerce.number().int(),
  shipIds: z.array(z.string().min(1)).min(1),
});

export const poolingRouter = Router();

poolingRouter.post("/", async (req, res, next) => {
  try {
    const payload = payloadSchema.parse(req.body);
    const result = await container.useCases.createPool.execute(payload);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

