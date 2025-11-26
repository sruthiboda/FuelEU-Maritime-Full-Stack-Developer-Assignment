import { useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { services } from "../services";

export function BankingTab() {
  const [shipId, setShipId] = useState("R001");
  const [year, setYear] = useState(2024);
  const [amount, setAmount] = useState(100);
  const queryClient = useQueryClient();

  const bankingQuery = useQuery({
    queryKey: ["banking", shipId, year],
    queryFn: async () => {
      const [snapshot, summary, records] = await Promise.all([
        services.compliance.getSnapshot(shipId, year),
        services.banking.getSummary(shipId, year),
        services.banking.listRecords(shipId, year),
      ]);
      const cbAfterBanking =
        snapshot.cbGco2eq - summary.totalBanked + summary.totalApplied;
      return { snapshot, summary, records, cbAfterBanking };
    },
  });

  const bankMutation = useMutation({
    mutationFn: () => services.banking.bankSurplus(shipId, year, amount),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["banking", shipId, year] }),
  });

  const applyMutation = useMutation({
    mutationFn: () => services.banking.applyBanked(shipId, year, amount),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["banking", shipId, year] }),
  });

  const state = bankingQuery.data;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap gap-4">
        <input
          className="rounded border border-slate-200 px-3 py-2"
          value={shipId}
          onChange={(e) => setShipId(e.target.value)}
          placeholder="Ship ID"
        />
        <input
          className="rounded border border-slate-200 px-3 py-2"
          type="number"
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
        />
        <input
          className="rounded border border-slate-200 px-3 py-2"
          type="number"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          min={0}
        />
      </div>

      {state && (
        <div className="grid gap-4 md:grid-cols-3">
          <KpiCard label="CB (base)" value={state.snapshot.cbGco2eq} />
          <KpiCard label="CB after banking" value={state.cbAfterBanking} />
          <KpiCard label="Banked Available" value={state.summary.available} />
        </div>
      )}

      <div className="flex flex-wrap gap-4">
        <button
          className="rounded bg-brand-500 px-4 py-2 text-white disabled:opacity-50"
          onClick={() => bankMutation.mutate()}
          disabled={bankMutation.isPending}
        >
          Bank Surplus
        </button>
        <button
          className="rounded bg-slate-800 px-4 py-2 text-white disabled:opacity-50"
          onClick={() => applyMutation.mutate()}
          disabled={applyMutation.isPending}
        >
          Apply to Deficit
        </button>
      </div>

      <div className="rounded border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              {["Kind", "Amount", "Timestamp"].map((header) => (
                <th key={header} className="px-4 py-3 text-left font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state?.records.map((record) => (
              <tr key={record.id}>
                <td className="px-4 py-2">{record.kind}</td>
                <td className="px-4 py-2">
                  {record.amountGco2eq.toLocaleString()}
                </td>
                <td className="px-4 py-2">
                  {new Date(record.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
            {state?.records.length === 0 && (
              <tr>
                <td className="px-4 py-4 text-center" colSpan={3}>
                  No banking activity yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function KpiCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-semibold">
        {Number(value ?? 0).toLocaleString(undefined, {
          maximumFractionDigits: 2,
        })}
      </p>
    </div>
  );
}

