import { Router } from "express";
import { z } from "zod";
import { container } from "../../../infrastructure/server/container";

const filtersSchema = z.object({
  vesselType: z.string().optional(),
  fuelType: z.string().optional(),
  year: z.coerce.number().int().optional(),
});

export const routesRouter = Router();

routesRouter.get("/", async (req, res, next) => {
  try {
    const filters = filtersSchema.parse(req.query);
    const routes = await container.useCases.listRoutes.execute(filters);
    res.json(routes);
  } catch (error) {
    next(error);
  }
});

routesRouter.get("/comparison", async (_req, res, next) => {
  try {
    const comparison = await container.useCases.getComparison.execute();
    res.json({ data: comparison });
  } catch (error) {
    next(error);
  }
});

routesRouter.post("/:routeId/baseline", async (req, res, next) => {
  try {
    const { routeId } = z
      .object({ routeId: z.string().min(1) })
      .parse(req.params);
    await container.useCases.setBaseline.execute(routeId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

