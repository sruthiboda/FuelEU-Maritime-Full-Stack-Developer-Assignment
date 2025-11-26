import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { services } from "../services";

const TARGET = 89.3368;

export function CompareTab() {
  const comparisonQuery = useQuery({
    queryKey: ["route-comparison"],
    queryFn: () => services.routes.listComparisons(),
  });

  const data = comparisonQuery.data ?? [];

  return (
    <section className="space-y-6">
      <div className="overflow-x-auto rounded border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              {[
                "Route",
                "Baseline (gCO₂e/MJ)",
                "Comparison (gCO₂e/MJ)",
                "% difference",
                "Compliant",
              ].map((header) => (
                <th key={header} className="px-4 py-3 text-left font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((item) => (
              <tr key={item.routeId}>
                <td className="px-4 py-2 font-medium">{item.routeId}</td>
                <td className="px-4 py-2">{item.baselineIntensity.toFixed(2)}</td>
                <td className="px-4 py-2">
                  {item.comparisonIntensity.toFixed(2)}
                </td>
                <td className="px-4 py-2">
                  {item.percentDiff.toFixed(2)}%
                </td>
                <td className="px-4 py-2">
                  {item.compliant ? "✅" : "❌"}
                </td>
              </tr>
            ))}
            {comparisonQuery.isLoading && (
              <tr>
                <td className="px-4 py-4 text-center" colSpan={5}>
                  Loading comparison data...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="rounded border border-slate-200 bg-white p-4">
        <h3 className="mb-4 font-semibold">GHG Intensity Comparison</h3>
        <div className="h-80">
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="routeId" />
              <YAxis />
              <Tooltip />
              <Legend />
              <ReferenceLine
                y={TARGET}
                label="Target"
                stroke="#ef4444"
                strokeDasharray="4 4"
              />
              <Bar dataKey="baselineIntensity" fill="#93c5fd" name="Baseline" />
              <Bar dataKey="comparisonIntensity" fill="#0ea5e9" name="Route" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

