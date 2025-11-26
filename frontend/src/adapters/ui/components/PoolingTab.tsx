import { useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { services } from "../services";

export function PoolingTab() {
  const [year, setYear] = useState(2025);
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState<null | {
    poolId: number;
    members: { shipId: string; cbBefore: number; cbAfter: number }[];
  }>(null);

  const queryClient = useQueryClient();
  const adjustedQuery = useQuery({
    queryKey: ["adjusted", year],
    queryFn: () => services.compliance.listAdjusted(year),
  });

  const poolingMutation = useMutation({
    mutationFn: () => services.pooling.createPool(year, selected),
    onSuccess: (res) => {
      setResult({ poolId: res.poolId, members: res.members });
      queryClient.invalidateQueries({ queryKey: ["adjusted", year] });
    },
  });

  const toggleSelection = (shipId: string) => {
    setSelected((prev) =>
      prev.includes(shipId)
        ? prev.filter((id) => id !== shipId)
        : [...prev, shipId],
    );
  };

  const selectedMembers =
    adjustedQuery.data?.filter((item) => selected.includes(item.shipId)) ?? [];
  const poolSum = selectedMembers.reduce(
    (sum, member) => sum + member.cbAfterPooling,
    0,
  );
  const invalidPool = selectedMembers.length === 0 || poolSum < 0;

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-4">
        <label className="text-sm text-slate-600">Compliance Year</label>
        <input
          className="rounded border border-slate-200 px-3 py-2"
          type="number"
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
        />
      </div>

      <div className="overflow-x-auto rounded border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              {["Select", "Ship", "CB Base", "After Banking", "After Pooling"].map(
                (header) => (
                  <th key={header} className="px-4 py-3 text-left font-semibold">
                    {header}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {adjustedQuery.data?.map((ship) => (
              <tr key={ship.shipId}>
                <td className="px-4 py-2">
                  <input
                    type="checkbox"
                    checked={selected.includes(ship.shipId)}
                    onChange={() => toggleSelection(ship.shipId)}
                  />
                </td>
                <td className="px-4 py-2 font-medium">{ship.shipId}</td>
                <td className="px-4 py-2">
                  {ship.cbBase.toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}
                </td>
                <td className="px-4 py-2">
                  {ship.cbAfterBanking.toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}
                </td>
                <td className="px-4 py-2">
                  {ship.cbAfterPooling.toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between rounded border border-slate-200 bg-white p-4">
        <div>
          <p className="text-sm text-slate-500">Selected Pool Sum</p>
          <p
            className={`text-2xl font-semibold ${
              poolSum >= 0 ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {poolSum.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </p>
        </div>
        <button
          className="rounded bg-brand-500 px-4 py-2 text-white disabled:opacity-50"
          disabled={invalidPool || poolingMutation.isPending}
          onClick={() => poolingMutation.mutate()}
        >
          Create Pool
        </button>
      </div>

      {result && (
        <div className="rounded border border-slate-200 bg-white p-4">
          <h4 className="mb-3 font-semibold">Pool #{result.poolId}</h4>
          <div className="grid gap-3 md:grid-cols-2">
            {result.members.map((member) => (
              <div
                key={member.shipId}
                className="rounded border border-slate-100 p-3 text-sm"
              >
                <p className="font-semibold">{member.shipId}</p>
                <p>
                  Before:{" "}
                  {member.cbBefore.toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}
                </p>
                <p>
                  After:{" "}
                  {member.cbAfter.toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

