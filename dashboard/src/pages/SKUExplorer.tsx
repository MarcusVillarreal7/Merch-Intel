import { useState, useMemo } from "react";
import Header from "../components/layout/Header";
import FilterBar from "../components/layout/FilterBar";
import skuData from "../data/sku_master.json";
import type { SKU } from "../types";

const allSkus = skuData as SKU[];

type SortKey = keyof SKU;

const CATEGORIES = ["All", "RTW", "Footwear", "Leather Goods", "Accessories", "Denim"];
const RISK_LEVELS = ["All", "Low", "Medium", "High"];
const SEASONS = ["All", "FW25", "SS25", "Pre-Fall 25", "Resort 25"];
const PAGE_SIZE = 30;

export default function SKUExplorer() {
  const [category, setCategory] = useState("All");
  const [risk, setRisk] = useState("All");
  const [season, setSeason] = useState("All");
  const [sortKey, setSortKey] = useState<SortKey>("sku_id");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let data = allSkus;
    if (category !== "All") data = data.filter((s) => s.category === category);
    if (risk !== "All") data = data.filter((s) => s.risk_level === risk);
    if (season !== "All") data = data.filter((s) => s.season === season);
    return data;
  }, [category, risk, season]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      let cmp = 0;
      if (typeof av === "string") cmp = av.localeCompare(bv as string);
      else cmp = (av as number) - (bv as number);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paged = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
    setPage(1);
  };

  const SortIcon = ({ col }: { col: SortKey }) => (
    <span className="ml-1 text-text-muted">
      {sortKey === col ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
    </span>
  );

  const riskColor = (level: string) =>
    level === "High" ? "text-red" : level === "Medium" ? "text-amber" : "text-green";

  return (
    <div className="animate-fade-in">
      <Header title="SKU Explorer" subtitle={`${filtered.length} SKUs matching filters`} />

      <div className="flex flex-wrap gap-4 mb-6">
        <FilterBar label="Category" options={CATEGORIES} selected={category} onChange={(v) => { setCategory(v); setPage(1); }} />
        <FilterBar label="Risk" options={RISK_LEVELS} selected={risk} onChange={(v) => { setRisk(v); setPage(1); }} />
        <FilterBar label="Season" options={SEASONS} selected={season} onChange={(v) => { setSeason(v); setPage(1); }} />
      </div>

      <div className="bg-bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {([
                  ["sku_id", "SKU ID"],
                  ["product_name", "Product"],
                  ["category", "Category"],
                  ["season", "Season"],
                  ["retail_price", "Price"],
                  ["sell_through_pct", "Sell-Through"],
                  ["velocity_per_week", "Velocity"],
                  ["total_revenue", "Revenue"],
                  ["risk_level", "Risk"],
                ] as [SortKey, string][]).map(([key, label]) => (
                  <th
                    key={key}
                    className="text-left px-4 py-3 text-text-muted text-xs uppercase cursor-pointer hover:text-gold whitespace-nowrap"
                    onClick={() => handleSort(key)}
                  >
                    {label}<SortIcon col={key} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.map((s) => (
                <tr key={s.sku_id} className="border-b border-border/50 hover:bg-bg-hover transition-colors">
                  <td className="px-4 py-3 text-text-secondary font-mono text-xs">{s.sku_id}</td>
                  <td className="px-4 py-3 text-text-primary whitespace-nowrap">{s.product_name}</td>
                  <td className="px-4 py-3 text-text-secondary">{s.category}</td>
                  <td className="px-4 py-3 text-text-secondary">{s.season}</td>
                  <td className="px-4 py-3 text-text-secondary">${s.retail_price.toLocaleString()}</td>
                  <td className="px-4 py-3 text-text-secondary">{(s.sell_through_pct * 100).toFixed(1)}%</td>
                  <td className="px-4 py-3 text-text-secondary">{s.velocity_per_week.toFixed(1)}</td>
                  <td className="px-4 py-3 text-text-secondary">${(s.total_revenue / 1000).toFixed(0)}K</td>
                  <td className={`px-4 py-3 font-medium ${riskColor(s.risk_level)}`}>{s.risk_level}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-border">
          <p className="text-xs text-text-muted">
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, sorted.length)} of {sorted.length}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 text-xs rounded-md bg-bg-hover text-text-secondary border border-border disabled:opacity-30 hover:border-gold-dim"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                  page === i + 1
                    ? "bg-gold text-bg-primary font-medium"
                    : "bg-bg-hover text-text-secondary border border-border hover:border-gold-dim"
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 text-xs rounded-md bg-bg-hover text-text-secondary border border-border disabled:opacity-30 hover:border-gold-dim"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
