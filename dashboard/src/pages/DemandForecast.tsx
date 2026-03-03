import { useState, useMemo } from "react";
import Header from "../components/layout/Header";
import KPICard from "../components/cards/KPICard";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ScatterChart, Scatter, ZAxis, Cell,
} from "recharts";
import skuData from "../data/sku_master.json";
import forecastData from "../data/sku_forecasts.json";
import type { SKU, Forecast } from "../types";

const skus = skuData as SKU[];
const forecasts = forecastData as Forecast[];

const CATEGORY_COLORS: Record<string, string> = {
  RTW: "#C9A96E",
  Footwear: "#D4BA8A",
  "Leather Goods": "#8A7346",
  Accessories: "#9A9A9E",
  Denim: "#6B6B70",
};

export default function DemandForecast() {
  const [selectedSku, setSelectedSku] = useState(skus[0].sku_id);

  const sku = useMemo(() => skus.find((s) => s.sku_id === selectedSku)!, [selectedSku]);
  const skuForecasts = useMemo(
    () => forecasts.filter((f) => f.sku_id === selectedSku),
    [selectedSku]
  );

  const scatterData = useMemo(
    () => skus.map((s) => ({
      velocity: s.velocity_per_week,
      sellThrough: s.sell_through_pct * 100,
      name: s.product_name,
      category: s.category,
      sku_id: s.sku_id,
    })),
    []
  );

  return (
    <div className="animate-fade-in">
      <Header title="Demand Forecast" subtitle="XGBoost 12-week unit projections with 95% confidence intervals" />

      {/* SKU Selector */}
      <div className="mb-6">
        <select
          value={selectedSku}
          onChange={(e) => setSelectedSku(e.target.value)}
          className="bg-bg-card border border-border rounded-lg px-4 py-2 text-text-primary text-sm focus:border-gold outline-none"
        >
          {skus.map((s) => (
            <option key={s.sku_id} value={s.sku_id}>
              {s.sku_id} — {s.product_name} ({s.category})
            </option>
          ))}
        </select>
      </div>

      {/* Detail Cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <KPICard label="Current Price" value={sku.retail_price.toLocaleString()} prefix="$" />
        <KPICard label="Sell-Through" value={(sku.sell_through_pct * 100).toFixed(1)} suffix="%" />
        <KPICard label="Velocity" value={sku.velocity_per_week.toFixed(1)} suffix=" units/wk" />
        <KPICard label="Risk Level" value={sku.risk_level} />
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Forecast Area Chart */}
        <div className="bg-bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm text-text-muted uppercase tracking-wider mb-4">12-Week Forecast</h3>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={skuForecasts}>
              <CartesianGrid stroke="#2A2A2E" strokeDasharray="3 3" />
              <XAxis dataKey="week_number" tick={{ fill: "#9A9A9E", fontSize: 12 }} label={{ value: "Week", position: "insideBottom", offset: -5, fill: "#6B6B70" }} />
              <YAxis tick={{ fill: "#9A9A9E", fontSize: 12 }} label={{ value: "Units", angle: -90, position: "insideLeft", fill: "#6B6B70" }} />
              <Tooltip
                contentStyle={{ backgroundColor: "#161618", border: "1px solid #2A2A2E", borderRadius: 8 }}
                labelStyle={{ color: "#F5F5F5" }}
                formatter={(value, name) => [Number(value).toFixed(1), name]}
              />
              <Area
                type="monotone"
                dataKey="upper_bound_95"
                stackId="band"
                stroke="none"
                fill="transparent"
              />
              <Area
                type="monotone"
                dataKey="lower_bound_95"
                stackId="band"
                stroke="none"
                fill="rgba(201, 169, 110, 0.15)"
              />
              <Area
                type="monotone"
                dataKey="predicted_units"
                stroke="#C9A96E"
                fill="rgba(201, 169, 110, 0.08)"
                strokeWidth={2}
                dot={{ fill: "#C9A96E", r: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Scatter Plot: Velocity vs Sell-Through */}
        <div className="bg-bg-card border border-border rounded-lg p-5">
          <h3 className="text-sm text-text-muted uppercase tracking-wider mb-4">Velocity vs Sell-Through</h3>
          <ResponsiveContainer width="100%" height={320}>
            <ScatterChart>
              <CartesianGrid stroke="#2A2A2E" strokeDasharray="3 3" />
              <XAxis
                dataKey="velocity"
                type="number"
                tick={{ fill: "#9A9A9E", fontSize: 12 }}
                label={{ value: "Velocity (units/wk)", position: "insideBottom", offset: -5, fill: "#6B6B70" }}
              />
              <YAxis
                dataKey="sellThrough"
                type="number"
                tick={{ fill: "#9A9A9E", fontSize: 12 }}
                label={{ value: "Sell-Through %", angle: -90, position: "insideLeft", fill: "#6B6B70" }}
              />
              <ZAxis range={[40, 40]} />
              <Tooltip
                contentStyle={{ backgroundColor: "#161618", border: "1px solid #2A2A2E", borderRadius: 8 }}
                formatter={(value) => Number(value).toFixed(1)}
                labelFormatter={(_label, payload) => {
                  const item = payload?.[0]?.payload as { name?: string; category?: string } | undefined;
                  return item ? `${item.name} (${item.category})` : "";
                }}
              />
              <Scatter data={scatterData}>
                {scatterData.map((d, i) => (
                  <Cell key={i} fill={CATEGORY_COLORS[d.category] || "#C9A96E"} fillOpacity={0.7} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-3 justify-center">
            {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
              <span key={cat} className="flex items-center gap-1.5 text-xs text-text-muted">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                {cat}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
