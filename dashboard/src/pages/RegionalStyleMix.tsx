import { useMemo, useState } from "react";
import Header from "../components/layout/Header";
import FilterBar from "../components/layout/FilterBar";
import regionalData from "../data/regional_style_performance.json";
import type { RegionalPerformance } from "../types";

const regional = regionalData as RegionalPerformance[];

const REGIONS = ["North America", "Europe", "APAC", "Middle East"];
const CATEGORIES = ["RTW", "Footwear", "Leather Goods", "Accessories", "Denim"];

const HEAT_COLORS = [
  "#3B1A1A", // low
  "#5C2E1A",
  "#7D4A1A",
  "#9A6B2A",
  "#C9A96E", // high
];

function getHeatColor(value: number, min: number, max: number) {
  const t = max === min ? 0.5 : (value - min) / (max - min);
  const idx = Math.min(HEAT_COLORS.length - 1, Math.floor(t * HEAT_COLORS.length));
  return HEAT_COLORS[idx];
}

export default function RegionalStyleMix() {
  const [viewMode, setViewMode] = useState<string>("Sell-Through");

  const regionSummaries = useMemo(() =>
    REGIONS.map((region) => {
      const items = regional.filter((r) => r.region === region);
      const revenue = items.reduce((a, r) => a + r.revenue, 0);
      const avgST = items.reduce((a, r) => a + r.sell_through_pct, 0) / (items.length || 1) * 100;
      // Top category by revenue
      const catRevs: Record<string, number> = {};
      items.forEach((r) => { catRevs[r.category] = (catRevs[r.category] || 0) + r.revenue; });
      const topCat = Object.entries(catRevs).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";
      return { region, revenue, avgST, topCat };
    }),
    []
  );

  const heatmapData = useMemo(() => {
    const metric = viewMode === "Sell-Through" ? "sell_through_pct" : "over_index_score";
    const cells: { category: string; region: string; value: number }[] = [];
    CATEGORIES.forEach((cat) => {
      REGIONS.forEach((reg) => {
        const items = regional.filter((r) => r.category === cat && r.region === reg);
        const avg = items.length > 0
          ? items.reduce((a, r) => a + r[metric], 0) / items.length
          : 0;
        cells.push({
          category: cat,
          region: reg,
          value: metric === "sell_through_pct" ? avg * 100 : avg,
        });
      });
    });
    return cells;
  }, [viewMode]);

  const allValues = heatmapData.map((c) => c.value);
  const minVal = Math.min(...allValues);
  const maxVal = Math.max(...allValues);

  const topOverIndex = useMemo(() => {
    const byRegion: Record<string, typeof regional> = {};
    regional.forEach((r) => {
      if (r.over_index_score > 1.2) {
        if (!byRegion[r.region]) byRegion[r.region] = [];
        byRegion[r.region].push(r);
      }
    });
    // Top 3 per region
    Object.keys(byRegion).forEach((reg) => {
      byRegion[reg].sort((a, b) => b.over_index_score - a.over_index_score);
      byRegion[reg] = byRegion[reg].slice(0, 3);
    });
    return byRegion;
  }, []);

  return (
    <div className="animate-fade-in">
      <Header title="Regional Style Mix" subtitle="Category performance by region with over-index analysis" />

      {/* Region Cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {regionSummaries.map((r) => (
          <div key={r.region} className="bg-bg-card border border-border rounded-lg p-5 hover:border-gold-dim transition-colors">
            <p className="text-xs text-text-muted uppercase tracking-wider mb-2">{r.region}</p>
            <p className="text-xl font-semibold text-text-primary">${(r.revenue / 1_000_000).toFixed(1)}M</p>
            <div className="mt-2 space-y-1">
              <p className="text-xs text-text-secondary">Avg Sell-Through: {r.avgST.toFixed(1)}%</p>
              <p className="text-xs text-text-secondary">Top Category: {r.topCat}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Heatmap */}
        <div className="bg-bg-card border border-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm text-text-muted uppercase tracking-wider">Category x Region Heatmap</h3>
            <FilterBar
              label=""
              options={["Sell-Through", "Over-Index"]}
              selected={viewMode}
              onChange={setViewMode}
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="text-left p-2 text-xs text-text-muted" />
                  {REGIONS.map((r) => (
                    <th key={r} className="p-2 text-xs text-text-muted text-center">{r}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CATEGORIES.map((cat) => (
                  <tr key={cat}>
                    <td className="p-2 text-xs text-text-secondary">{cat}</td>
                    {REGIONS.map((reg) => {
                      const cell = heatmapData.find((c) => c.category === cat && c.region === reg);
                      const val = cell?.value ?? 0;
                      return (
                        <td key={reg} className="p-1">
                          <div
                            className="rounded-md p-3 text-center text-xs font-medium text-text-primary"
                            style={{ backgroundColor: getHeatColor(val, minVal, maxVal) }}
                          >
                            {viewMode === "Sell-Through" ? `${val.toFixed(1)}%` : val.toFixed(2)}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Over-Indexing Styles */}
        <div className="bg-bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm text-text-muted uppercase tracking-wider mb-4">Top Over-Indexing Styles by Region</h3>
          <div className="space-y-4">
            {REGIONS.map((region) => (
              <div key={region}>
                <p className="text-xs text-gold uppercase tracking-wider mb-2">{region}</p>
                {(topOverIndex[region] || []).map((item) => (
                  <div key={`${item.sku_id}-${item.region}`} className="flex items-center justify-between py-1.5 border-b border-border/50">
                    <div>
                      <p className="text-sm text-text-primary">{item.product_name}</p>
                      <p className="text-xs text-text-muted">{item.category}</p>
                    </div>
                    <span className="text-sm font-medium text-gold">{item.over_index_score.toFixed(2)}x</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
