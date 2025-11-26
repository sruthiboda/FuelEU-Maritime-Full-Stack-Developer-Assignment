import { useState } from "react";
import { RoutesTab } from "./components/RoutesTab";
import { CompareTab } from "./components/CompareTab";
import { BankingTab } from "./components/BankingTab";
import { PoolingTab } from "./components/PoolingTab";

const tabs = [
  { id: "routes", label: "Routes" },
  { id: "compare", label: "Compare" },
  { id: "banking", label: "Banking" },
  { id: "pooling", label: "Pooling" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState(tabs[0].id);

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <header className="mb-8">
          <p className="text-sm uppercase tracking-wide text-brand-600">
            FuelEU Maritime
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            Compliance Dashboard
          </h1>
          <p className="text-slate-600">
            Monitor routes, compare intensities, and manage banking & pooling.
          </p>
        </header>

        <div className="mb-6 flex flex-wrap gap-2 rounded border border-slate-200 bg-white p-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`rounded px-4 py-2 text-sm font-semibold ${
                activeTab === tab.id
                  ? "bg-brand-500 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "routes" && <RoutesTab />}
        {activeTab === "compare" && <CompareTab />}
        {activeTab === "banking" && <BankingTab />}
        {activeTab === "pooling" && <PoolingTab />}
      </div>
    </main>
  );
}

