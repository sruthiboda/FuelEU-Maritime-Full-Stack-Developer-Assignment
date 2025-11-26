import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App.";

vi.mock("../services", () => {
  const routes = {
    list: vi.fn().mockResolvedValue([]),
    setBaseline: vi.fn(),
    listComparisons: vi.fn().mockResolvedValue([]),
  };
  const compliance = {
    getSnapshot: vi
      .fn()
      .mockResolvedValue({ shipId: "R001", year: 2024, cbGco2eq: 0 }),
    listAdjusted: vi.fn().mockResolvedValue([]),
  };
  const banking = {
    getSummary: vi.fn().mockResolvedValue({
      shipId: "R001",
      year: 2024,
      totalBanked: 0,
      totalApplied: 0,
      available: 0,
    }),
    listRecords: vi.fn().mockResolvedValue([]),
    bankSurplus: vi.fn(),
    applyBanked: vi.fn(),
  };
  const pooling = {
    createPool: vi.fn().mockResolvedValue({
      poolId: 1,
      year: 2025,
      poolSum: 0,
      members: [],
    }),
  };
  return {
    services: { routes, compliance, banking, pooling },
  };
});

const renderWithClient = () => {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>
  );
};

describe("App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders tab navigation", async () => {
    renderWithClient();
    expect(screen.getByText("Routes")).toBeInTheDocument();
    expect(screen.getByText("Compare")).toBeInTheDocument();
    expect(screen.getByText("Banking")).toBeInTheDocument();
    expect(screen.getByText("Pooling")).toBeInTheDocument();
  });
});
