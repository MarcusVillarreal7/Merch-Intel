"""
Regional Style Performance Analysis.
Computes over-index scores per SKU × region.
Reads: sku_master.csv, sku_weekly_sales.csv
Produces: regional_style_performance.csv
"""
import pandas as pd
import os

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data", "csvs")


def main():
    print("Loading data...")
    skus = pd.read_csv(os.path.join(DATA_DIR, "sku_master.csv"))
    sales = pd.read_csv(os.path.join(DATA_DIR, "sku_weekly_sales.csv"))

    # Regional totals
    total_revenue_by_region = sales.groupby("region")["revenue"].sum()
    total_revenue_all = sales["revenue"].sum()
    region_share_of_total = total_revenue_by_region / total_revenue_all

    # Per SKU × region aggregation
    sku_region = sales.groupby(["sku_id", "region"]).agg(
        units_sold=("units_sold", "sum"),
        revenue=("revenue", "sum"),
        weeks_active=("week_number", "nunique"),
    ).reset_index()

    # Merge SKU info
    sku_region = sku_region.merge(
        skus[["sku_id", "product_name", "category", "total_produced", "total_sold"]],
        on="sku_id",
    )

    # Sell-through within region (approximated as region units / total produced)
    sku_region["sell_through_pct"] = round(sku_region["units_sold"] / sku_region["total_produced"], 4)
    sku_region["velocity_per_week"] = round(sku_region["units_sold"] / sku_region["weeks_active"].clip(lower=1), 2)

    # Over-index score
    # (region_share_of_sku_sales) / (region_share_of_total_revenue)
    sku_totals = sku_region.groupby("sku_id")["revenue"].sum().rename("sku_total_revenue")
    sku_region = sku_region.merge(sku_totals, on="sku_id")
    sku_region["region_share_of_sku"] = sku_region["revenue"] / sku_region["sku_total_revenue"]
    sku_region["region_share_of_total"] = sku_region["region"].map(region_share_of_total)
    sku_region["over_index_score"] = round(
        sku_region["region_share_of_sku"] / sku_region["region_share_of_total"], 3
    )

    # Select output columns
    output = sku_region[[
        "sku_id", "product_name", "category", "region",
        "units_sold", "revenue", "sell_through_pct",
        "velocity_per_week", "over_index_score",
    ]].sort_values(["region", "over_index_score"], ascending=[True, False])

    out_path = os.path.join(DATA_DIR, "regional_style_performance.csv")
    output.to_csv(out_path, index=False)
    print(f"regional_style_performance.csv: {len(output)} rows -> {out_path}")

    # Summary
    print(f"\nRegional Summary:")
    for region in sorted(sku_region["region"].unique()):
        r = sku_region[sku_region["region"] == region]
        rev = r["revenue"].sum()
        over = len(r[r["over_index_score"] > 1.2])
        under = len(r[r["over_index_score"] < 0.8])
        print(f"  {region}: ${rev:,.0f} revenue, {over} over-indexing, {under} under-indexing")


if __name__ == "__main__":
    main()
