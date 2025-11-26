import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { services } from "../services";
import { RouteFilters } from "../../../core/domain/route";

const initialFilters: RouteFilters = {
  vesselType: "",
  fuelType: "",
  year: undefined,
};

export function RoutesTab() {
  const [filters, setFilters] = useState(initialFilters);
  const queryClient = useQueryClient();

  const routesQuery = useQuery({
    queryKey: ["routes", filters],
    queryFn: () => services.routes.list(filters),
  });

  const baselineMutation = useMutation({
    mutationFn: (routeId: string) => services.routes.setBaseline(routeId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["routes"] }),
  });

  const onFilterChange = (
    key: keyof RouteFilters,
    value: string | number | undefined,
  ) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value === "" ? undefined : value,
    }));
  };

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <input
          className="rounded border border-slate-200 px-3 py-2"
          placeholder="Vessel Type"
          value={filters.vesselType ?? ""}
          onChange={(e) => onFilterChange("vesselType", e.target.value)}
        />
        <input
          className="rounded border border-slate-200 px-3 py-2"
          placeholder="Fuel Type"
          value={filters.fuelType ?? ""}
          onChange={(e) => onFilterChange("fuelType", e.target.value)}
        />
        <input
          className="rounded border border-slate-200 px-3 py-2"
          placeholder="Year"
          type="number"
          value={filters.year ?? ""}
          onChange={(e) =>
            onFilterChange(
              "year",
              e.target.value ? Number(e.target.value) : undefined,
            )
          }
        />
      </div>

      <div className="overflow-x-auto rounded border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              {[
                "Route ID",
                "Vessel",
                "Fuel",
                "Year",
                "gCO₂e/MJ",
                "Fuel (t)",
                "Distance (km)",
                "Emissions (t)",
                "Baseline",
                "Actions",
              ].map((header) => (
                <th key={header} className="px-4 py-3 text-left font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {routesQuery.data?.map((route) => (
              <tr key={route.routeId} className="hover:bg-slate-50">
                <td className="px-4 py-2 font-medium">{route.routeId}</td>
                <td className="px-4 py-2">{route.vesselType}</td>
                <td className="px-4 py-2">{route.fuelType}</td>
                <td className="px-4 py-2">{route.year}</td>
                <td className="px-4 py-2">{route.ghgIntensity.toFixed(2)}</td>
                <td className="px-4 py-2">{route.fuelConsumption.toLocaleString()}</td>
                <td className="px-4 py-2">{route.distance.toLocaleString()}</td>
                <td className="px-4 py-2">
                  {route.totalEmissions.toLocaleString()}
                </td>
                <td className="px-4 py-2">
                  {route.isBaseline ? (
                    <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs text-emerald-700">
                      Baseline
                    </span>
                  ) : (
                    "-"
                  )}
                </td>
                <td className="px-4 py-2">
                  <button
                    className="rounded bg-brand-500 px-3 py-1 text-white disabled:opacity-50"
                    disabled={route.isBaseline || baselineMutation.isPending}
                    onClick={() => baselineMutation.mutate(route.routeId)}
                  >
                    Set Baseline
                  </button>
                </td>
              </tr>
            ))}
            {routesQuery.isLoading && (
              <tr>
                <td className="px-4 py-4 text-center" colSpan={10}>
                  Loading routes...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

