import { PoolingApiPort } from "../ports/api";
import { PoolResponse } from "../domain/pooling";

export class PoolingService {
  constructor(private readonly port: PoolingApiPort) {}

  createPool(year: number, shipIds: string[]): Promise<PoolResponse> {
    return this.port.createPool({ year, shipIds });
  }
}

