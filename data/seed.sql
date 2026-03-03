-- Merch-Intel Database Schema
-- PostgreSQL 16

CREATE TABLE IF NOT EXISTS sku_master (
    sku_id VARCHAR(20) PRIMARY KEY,
    product_name VARCHAR(100) NOT NULL,
    category VARCHAR(30) NOT NULL,
    sub_category VARCHAR(30) NOT NULL,
    season VARCHAR(20) NOT NULL,
    retail_price NUMERIC(10,2) NOT NULL,
    cost_price NUMERIC(10,2) NOT NULL,
    margin_pct NUMERIC(5,3) NOT NULL,
    total_produced INTEGER NOT NULL,
    launch_week INTEGER NOT NULL,
    total_sold INTEGER,
    sell_through_pct NUMERIC(6,4),
    weeks_on_sale INTEGER,
    velocity_per_week NUMERIC(8,2),
    total_revenue NUMERIC(12,2),
    risk_level VARCHAR(10)
);

CREATE TABLE IF NOT EXISTS sku_weekly_sales (
    id SERIAL PRIMARY KEY,
    sku_id VARCHAR(20) REFERENCES sku_master(sku_id),
    week_number INTEGER NOT NULL,
    units_sold INTEGER NOT NULL,
    cumulative_sold INTEGER NOT NULL,
    sell_through_pct NUMERIC(6,4),
    revenue NUMERIC(12,2),
    region VARCHAR(30) NOT NULL,
    channel VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS sku_forecasts (
    id SERIAL PRIMARY KEY,
    sku_id VARCHAR(20) REFERENCES sku_master(sku_id),
    week_number INTEGER NOT NULL,
    predicted_units NUMERIC(8,1),
    upper_bound_95 NUMERIC(8,1),
    lower_bound_95 NUMERIC(8,1),
    model_confidence NUMERIC(5,3)
);

CREATE TABLE IF NOT EXISTS markdown_recommendations (
    id SERIAL PRIMARY KEY,
    sku_id VARCHAR(20) REFERENCES sku_master(sku_id),
    product_name VARCHAR(100),
    category VARCHAR(30),
    retail_price NUMERIC(10,2),
    current_sell_through NUMERIC(6,4),
    risk_level VARCHAR(10),
    recommended_markdown_week INTEGER,
    recommended_discount_pct NUMERIC(4,2),
    projected_revenue_full_price NUMERIC(12,2),
    projected_revenue_with_markdown NUMERIC(12,2),
    revenue_uplift NUMERIC(12,2),
    projected_final_sell_through NUMERIC(6,4)
);

CREATE TABLE IF NOT EXISTS regional_style_performance (
    id SERIAL PRIMARY KEY,
    sku_id VARCHAR(20) REFERENCES sku_master(sku_id),
    product_name VARCHAR(100),
    category VARCHAR(30),
    region VARCHAR(30),
    units_sold INTEGER,
    revenue NUMERIC(12,2),
    sell_through_pct NUMERIC(6,4),
    velocity_per_week NUMERIC(8,2),
    over_index_score NUMERIC(6,3)
);

-- Load data from CSVs
COPY sku_master FROM '/data/csvs/sku_master.csv' CSV HEADER;
COPY sku_weekly_sales(sku_id, week_number, units_sold, cumulative_sold, sell_through_pct, revenue, region, channel) FROM '/data/csvs/sku_weekly_sales.csv' CSV HEADER;
COPY sku_forecasts(sku_id, week_number, predicted_units, upper_bound_95, lower_bound_95, model_confidence) FROM '/data/csvs/sku_forecasts.csv' CSV HEADER;
COPY markdown_recommendations(sku_id, product_name, category, retail_price, current_sell_through, risk_level, recommended_markdown_week, recommended_discount_pct, projected_revenue_full_price, projected_revenue_with_markdown, revenue_uplift, projected_final_sell_through) FROM '/data/csvs/markdown_recommendations.csv' CSV HEADER;
COPY regional_style_performance(sku_id, product_name, category, region, units_sold, revenue, sell_through_pct, velocity_per_week, over_index_score) FROM '/data/csvs/regional_style_performance.csv' CSV HEADER;
