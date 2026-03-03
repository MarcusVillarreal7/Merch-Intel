export interface SKU {
  sku_id: string;
  product_name: string;
  category: string;
  sub_category: string;
  season: string;
  retail_price: number;
  cost_price: number;
  margin_pct: number;
  total_produced: number;
  launch_week: number;
  total_sold: number;
  sell_through_pct: number;
  weeks_on_sale: number;
  velocity_per_week: number;
  total_revenue: number;
  risk_level: string;
}

export interface WeeklySales {
  sku_id: string;
  week_number: number;
  units_sold: number;
  cumulative_sold: number;
  sell_through_pct: number;
  revenue: number;
  region: string;
  channel: string;
}

export interface Forecast {
  sku_id: string;
  week_number: number;
  predicted_units: number;
  upper_bound_95: number;
  lower_bound_95: number;
  model_confidence: number;
}

export interface MarkdownRecommendation {
  sku_id: string;
  product_name: string;
  category: string;
  retail_price: number;
  current_sell_through: number;
  risk_level: string;
  recommended_markdown_week: number;
  recommended_discount_pct: number;
  projected_revenue_full_price: number;
  projected_revenue_with_markdown: number;
  revenue_uplift: number;
  projected_final_sell_through: number;
}

export interface BrandDilution {
  total_skus: number;
  markdown_candidates: number;
  pct_marked_down: number;
  avg_markdown_depth: number;
  full_price_revenue_pct: number;
}

export interface RegionalPerformance {
  sku_id: string;
  product_name: string;
  category: string;
  region: string;
  units_sold: number;
  revenue: number;
  sell_through_pct: number;
  velocity_per_week: number;
  over_index_score: number;
}

export interface CategorySummary {
  category: string;
  total_revenue: number;
  avg_sell_through: number;
  avg_margin: number;
  total_skus: number;
  at_risk_skus: number;
  avg_velocity: number;
  remaining_units: number;
  pct_unsold: number;
  revenue_at_risk: number;
}
