import { useMemo } from "react";
import Header from "../components/layout/Header";
import KPICard from "../components/cards/KPICard";
import RiskCard from "../components/cards/RiskCard";
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, ReferenceLine, Cell,
} from "recharts";
import skuData from "../data/sku_master.json";
import type { SKU } from "../types";

const skus = skuData as SKU[];

const CHART_COLORS = ["#C9A96E", "#D4BA8A", "#8A7346", "#9A9A9E", "#6B6B70"];

export default function CategoryPerformance() {
  const categories = useMemo(() => {
    const cats = ["RTW", "Footwear", "Leather Goods", "Accessories", "Denim"];
    return cats.map((cat) => {
      const items = skus.filter((s) => s.category === cat);
      return {
        category: cat,
        total_revenue: items.reduce((a, s) => a + s.total_revenue, 0),
        avg_sell_through: items.reduce((a, s) => a + s.sell_through_pct, 0) / items.length * 100,
        avg_margin: items.reduce((a, s) => a + s.margin_pct, 0) / items.length * 100,
        total_skus: items.length,
        at_risk_skus: items.filter((s) => s.risk_level === "High" || s.risk_level === "Medium").length,
        avg_velocity: items.reduce((a, s) => a + s.velocity_per_week, 0) / items.length,
        remaining_units: items.reduce((a, s) => a + (s.total_produced - s.total_sold), 0),
        pct_unsold: items.reduce((a, s) => a + (1 - s.sell_through_pct), 0) / items.length * 100,
        revenue_at_risk: items.reduce((a, s) => a + (s.total_produced - s.total_sold) * s.retail_price, 0),
      };
    });
  }, []);

  const totals = useMemo(() => ({
    revenue: categories.reduce((a, c) => a + c.total_revenue, 0),
    avgST: categories.reduce((a, c) => a + c.avg_sell_through, 0) / categories.length,
    avgMargin: categories.reduce((a, c) => a + c.avg_margin, 0) / categories.length,
    atRisk: categories.reduce((a, c) => a + c.at_risk_skus, 0),
    avgVelocity: categories.reduce((a, c) => a + c.avg_velocity, 0) / categories.length,
  }), [categories]);

  return (
    <div className="animate-fade-in">
      <Header title="Category Performance" subtitle="Revenue, sell-through, and overproduction risk by product category" />

      <div className="grid grid-cols-5 gap-4 mb-8">
        <KPICard label="Total Revenue" value={`${(totals.revenue / 1_000_000).toFixed(1)}M`} prefix="$" />
        <KPICard label="Avg Sell-Through" value={totals.avgST.toFixed(1)} suffix="%" />
        <KPICard label="Blended Margin" value={totals.avgMargin.toFixed(1)} suffix="%" />
        <KPICard label="At-Risk SKUs" value={String(totals.atRisk)} />
        <KPICard label="Avg Velocity" value={totals.avgVelocity.toFixed(1)} suffix=" units/wk" />
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        {/* Revenue + Sell-Through Combo Chart */}
        <div className="bg-bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm text-text-muted uppercase tracking-wider mb-4">Revenue & Sell-Through by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={categories}>
              <CartesianGrid stroke="#2A2A2E" strokeDasharray="3 3" />
              <XAxis dataKey="category" tick={{ fill: "#9A9A9E", fontSize: 12 }} />
              <YAxis yAxisId="left" tick={{ fill: "#9A9A9E", fontSize: 12 }} tickFormatter={(v: number) => `$${(v / 1_000_000).toFixed(1)}M`} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: "#9A9A9E", fontSize: 12 }} tickFormatter={(v: number) => `${v.toFixed(0)}%`} />
              <Tooltip
                contentStyle={{ backgroundColor: "#161618", border: "1px solid #2A2A2E", borderRadius: 8 }}
                labelStyle={{ color: "#F5F5F5" }}
                formatter={(value, name) =>
                  name === "Revenue" ? [`$${(Number(value) / 1_000_000).toFixed(2)}M`, name] : [`${Number(value).toFixed(1)}%`, name]
                }
              />
              <Bar yAxisId="left" dataKey="total_revenue" name="Revenue" fill="#C9A96E" radius={[4, 4, 0, 0]} />
              <Line yAxisId="right" dataKey="avg_sell_through" name="Sell-Through" stroke="#D4BA8A" strokeWidth={2} dot={{ fill: "#D4BA8A" }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Margin by Category */}
        <div className="bg-bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm text-text-muted uppercase tracking-wider mb-4">Margin by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categories} layout="vertical">
              <CartesianGrid stroke="#2A2A2E" strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fill: "#9A9A9E", fontSize: 12 }} tickFormatter={(v: number) => `${v}%`} domain={[0, 85]} />
              <YAxis type="category" dataKey="category" tick={{ fill: "#9A9A9E", fontSize: 12 }} width={100} />
              <Tooltip
                contentStyle={{ backgroundColor: "#161618", border: "1px solid #2A2A2E", borderRadius: 8 }}
                formatter={(value) => [`${Number(value).toFixed(1)}%`, "Margin"]}
              />
              <ReferenceLine x={65} stroke="#C9A96E" strokeDasharray="3 3" label={{ value: "65% target", fill: "#C9A96E", fontSize: 11 }} />
              <Bar dataKey="avg_margin" radius={[0, 4, 4, 0]}>
                {categories.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Overproduction Risk Cards */}
      <h3 className="text-sm text-text-muted uppercase tracking-wider mb-4">Overproduction Risk by Category</h3>
      <div className="grid grid-cols-5 gap-4">
        {categories.map((cat) => (
          <RiskCard
            key={cat.category}
            category={cat.category}
            remainingUnits={cat.remaining_units}
            pctUnsold={cat.pct_unsold}
            revenueAtRisk={cat.revenue_at_risk}
          />
        ))}
      </div>
    </div>
  );
}
