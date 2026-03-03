# Merch Intel

Merch Intel is a full-stack merchandising intelligence project for luxury fashion.
It demonstrates how synthetic SKU-level data can be transformed into forecasts,
markdown recommendations, and regional style insights, then surfaced in a multi-tab dashboard.

## What This Project Shows

The dashboard answers five core merchandising questions:

1. Category Performance: Which categories are driving revenue, margin, and risk?
2. Demand Forecast: What will each SKU likely sell over the next 12 weeks?
3. Markdown Optimization: Which SKUs should be discounted, when, and by how much?
4. Regional Style Mix: Which categories and styles over-index in each region?
5. SKU Explorer: How does each SKU perform with filters and sorting?

## Data Pipeline

The project data flows through this pipeline:

1. Data generation (`data/generate_merch_data.py`)
- Generates 120 SKUs across 5 categories
- Generates 2,688 weekly sales rows
- Writes `data/csvs/sku_master.csv` and `data/csvs/sku_weekly_sales.csv`

2. Demand forecasting (`models/demand_forecast.py`)
- Builds feature set from SKU and weekly sales history
- Trains XGBoost regression model and quantile models
- Produces 12-week forecasts per SKU with 95% confidence bounds
- Writes `data/csvs/sku_forecasts.csv` (1,440 rows)

3. Markdown optimization (`models/markdown_optimizer.py`)
- Selects at-risk SKUs (sell-through < 65%, 12+ weeks on sale)
- Simulates markdown timing and discount depth
- Maximizes projected revenue recovery
- Writes `data/csvs/markdown_recommendations.csv` (30 rows)

4. Regional analysis (`models/regional_analysis.py`)
- Aggregates SKU x region performance
- Computes over-index score by region share vs market share
- Writes `data/csvs/regional_style_performance.csv` (470 rows)

5. Database seeding (`data/seed.sql`)
- Creates 5 Postgres tables
- Loads all CSV outputs with `COPY`

6. API layer (`api/src/routes/*.ts`)
- Exposes 9 endpoints across category, forecast, markdown, regional, and SKU routes

7. Dashboard layer (`dashboard/src/pages/*.tsx`)
- Renders five tab views with charts and tables

## Dashboard Tabs and Data Used

### 1) Category Performance
Data used:
- `dashboard/src/data/sku_master.json`

Shown on screen:
- KPI cards: total revenue, average sell-through, blended margin, at-risk SKUs, average velocity
- Revenue and sell-through combo chart by category
- Margin chart by category
- Overproduction risk cards (remaining units, percent unsold, revenue at risk)

### 2) Demand Forecast
Data used:
- `dashboard/src/data/sku_master.json`
- `dashboard/src/data/sku_forecasts.json`

Shown on screen:
- SKU selector
- KPI cards for selected SKU (price, sell-through, velocity, risk level)
- 12-week forecast area chart with confidence interval band
- Velocity vs sell-through scatter across all SKUs

### 3) Markdown Optimization
Data used:
- `dashboard/src/data/markdown_recommendations.json`
- `dashboard/src/data/sku_master.json`

Shown on screen:
- Candidate count, high-risk count, revenue-at-risk KPI cards
- Sortable markdown recommendation table
- Brand dilution gauges:
  - markdown exposure
  - average markdown depth
  - full-price revenue share

### 4) Regional Style Mix
Data used:
- `dashboard/src/data/regional_style_performance.json`

Shown on screen:
- Region summary cards (revenue, average sell-through, top category)
- Category x region heatmap (sell-through or over-index mode)
- Top over-indexing styles list by region

### 5) SKU Explorer
Data used:
- `dashboard/src/data/sku_master.json`

Shown on screen:
- 120-row SKU table with:
  - category/risk/season filters
  - sortable columns
  - pagination (30 rows per page)

## Important Current Behavior

The dashboard UI currently reads static JSON snapshots under `dashboard/src/data`.
The API and Postgres stack are fully implemented and running, but the frontend is not yet wired
to live API fetch calls.

## Run Locally

### Start backend stack (Postgres + API)

```bash
docker compose up -d
```

- Postgres: `localhost:5434`
- API: `localhost:3002`

### Start dashboard

```bash
cd dashboard
npm run dev
```

Default Vite URL is typically `http://localhost:5173` (or next available port).

### Run data pipeline manually

```bash
python3 data/generate_merch_data.py
python3 models/demand_forecast.py
python3 models/markdown_optimizer.py
python3 models/regional_analysis.py
```

