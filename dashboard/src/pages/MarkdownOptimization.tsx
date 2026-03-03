import { useMemo, useState } from "react";
import Header from "../components/layout/Header";
import KPICard from "../components/cards/KPICard";
import markdownData from "../data/markdown_recommendations.json";
import skuData from "../data/sku_master.json";
import type { MarkdownRecommendation, SKU } from "../types";

const recommendations = markdownData as MarkdownRecommendation[];
const skus = skuData as SKU[];

type SortKey = "risk_level" | "current_sell_through" | "recommended_discount_pct" | "revenue_uplift";

export default function MarkdownOptimization() {
  const [sortKey, setSortKey] = useState<SortKey>("risk_level");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sorted = useMemo(() => {
    const riskOrder: Record<string, number> = { High: 0, Medium: 1, Low: 2 };
    return [...recommendations].sort((a, b) => {
      let cmp: number;
      if (sortKey === "risk_level") {
        cmp = (riskOrder[a.risk_level] ?? 3) - (riskOrder[b.risk_level] ?? 3);
      } else {
        cmp = (a[sortKey] as number) - (b[sortKey] as number);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [sortKey, sortDir]);

  const highRisk = recommendations.filter((r) => r.risk_level === "High").length;
  const revenueAtRisk = useMemo(() => {
    const riskSkus = skus.filter((s) => s.risk_level === "High" || s.risk_level === "Medium");
    return riskSkus.reduce((a, s) => a + (s.total_produced - s.total_sold) * s.retail_price, 0);
  }, []);

  // Dilution metrics
  const pctMarkedDown = (recommendations.length / skus.length * 100).toFixed(1);
  const avgDepth = recommendations.length > 0
    ? (recommendations.reduce((a, r) => a + r.recommended_discount_pct, 0) / recommendations.length * 100).toFixed(1)
    : "0";
  const fullPriceRev = recommendations.reduce((a, r) => a + r.projected_revenue_full_price, 0);
  const totalRev = recommendations.reduce((a, r) => a + r.projected_revenue_with_markdown, 0);
  const fullPricePct = totalRev > 0 ? (fullPriceRev / totalRev * 100).toFixed(1) : "100";

  const riskColor = (level: string) =>
    level === "High" ? "text-red" : level === "Medium" ? "text-amber" : "text-green";

  const SortIcon = ({ col }: { col: SortKey }) => (
    <span className="ml-1 text-text-muted">
      {sortKey === col ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
    </span>
  );

  return (
    <div className="animate-fade-in">
      <Header title="Markdown Optimization" subtitle="Optimal markdown timing and depth to maximize revenue recovery" />

      <div className="grid grid-cols-3 gap-4 mb-8">
        <KPICard label="Markdown Candidates" value={String(recommendations.length)} />
        <KPICard label="High-Risk SKUs" value={String(highRisk)} />
        <KPICard label="Revenue at Risk" value={`${(revenueAtRisk / 1_000_000).toFixed(1)}M`} prefix="$" />
      </div>

      <div className="grid grid-cols-3 gap-6 mb-8">
        {/* Sortable Table */}
        <div className="col-span-2 bg-bg-card border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-3 text-text-muted text-xs uppercase">SKU</th>
                  <th className="text-left px-4 py-3 text-text-muted text-xs uppercase">Product</th>
                  <th className="text-left px-4 py-3 text-text-muted text-xs uppercase">Category</th>
                  <th className="text-left px-4 py-3 text-text-muted text-xs uppercase cursor-pointer hover:text-gold" onClick={() => handleSort("risk_level")}>
                    Risk<SortIcon col="risk_level" />
                  </th>
                  <th className="text-right px-4 py-3 text-text-muted text-xs uppercase cursor-pointer hover:text-gold" onClick={() => handleSort("current_sell_through")}>
                    Sell-Through<SortIcon col="current_sell_through" />
                  </th>
                  <th className="text-right px-4 py-3 text-text-muted text-xs uppercase cursor-pointer hover:text-gold" onClick={() => handleSort("recommended_discount_pct")}>
                    Discount<SortIcon col="recommended_discount_pct" />
                  </th>
                  <th className="text-right px-4 py-3 text-text-muted text-xs uppercase">Week</th>
                  <th className="text-right px-4 py-3 text-text-muted text-xs uppercase cursor-pointer hover:text-gold" onClick={() => handleSort("revenue_uplift")}>
                    Uplift<SortIcon col="revenue_uplift" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((r) => (
                  <tr key={r.sku_id} className="border-b border-border/50 hover:bg-bg-hover transition-colors">
                    <td className="px-4 py-3 text-text-secondary font-mono text-xs">{r.sku_id}</td>
                    <td className="px-4 py-3 text-text-primary">{r.product_name}</td>
                    <td className="px-4 py-3 text-text-secondary">{r.category}</td>
                    <td className={`px-4 py-3 font-medium ${riskColor(r.risk_level)}`}>{r.risk_level}</td>
                    <td className="px-4 py-3 text-right text-text-secondary">{(r.current_sell_through * 100).toFixed(1)}%</td>
                    <td className="px-4 py-3 text-right text-text-secondary">{(r.recommended_discount_pct * 100).toFixed(0)}%</td>
                    <td className="px-4 py-3 text-right text-text-secondary">Wk {r.recommended_markdown_week}</td>
                    <td className="px-4 py-3 text-right text-green">${(r.revenue_uplift / 1000).toFixed(0)}K</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Brand Dilution Panel */}
        <div className="bg-bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm text-text-muted uppercase tracking-wider mb-6">Brand Dilution</h3>
          <div className="space-y-6">
            <DilutionGauge
              label="Markdown Exposure"
              value={parseFloat(pctMarkedDown)}
              target={30}
              unit="%"
              description="% of SKUs marked down"
            />
            <DilutionGauge
              label="Avg Markdown Depth"
              value={parseFloat(avgDepth)}
              target={25}
              unit="%"
              description="Average discount applied"
            />
            <DilutionGauge
              label="Full-Price Revenue"
              value={parseFloat(fullPricePct)}
              target={75}
              unit="%"
              description="Revenue from full-price sales"
              invert
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function DilutionGauge({ label, value, target, unit, description, invert }: {
  label: string;
  value: number;
  target: number;
  unit: string;
  description: string;
  invert?: boolean;
}) {
  const isHealthy = invert ? value >= target : value <= target;
  const pct = Math.min(100, (value / (invert ? 100 : target * 1.5)) * 100);

  return (
    <div>
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-sm text-text-primary">{label}</span>
        <span className={`text-lg font-semibold ${isHealthy ? "text-green" : "text-red"}`}>
          {value}{unit}
        </span>
      </div>
      <div className="w-full h-2 bg-bg-hover rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${isHealthy ? "bg-green" : "bg-red"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-text-muted mt-1">{description} (target: {invert ? ">" : "<"}{target}{unit})</p>
    </div>
  );
}
