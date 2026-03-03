"""
Markdown Optimization Engine.
Identifies at-risk SKUs and recommends optimal markdown timing/depth.
Reads: sku_master.csv, sku_weekly_sales.csv
Produces: markdown_recommendations.csv
"""
import pandas as pd
import os

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data", "csvs")

# Lift factors by discount depth
LIFT_FACTORS = {
    0.15: 1.3,
    0.20: 1.6,
    0.25: 2.0,
    0.30: 2.5,
    0.35: 3.0,
}

SELLING_PERIOD_END = 24       # Historical sales end here
MARKDOWN_WINDOW_END = 32      # Extended markdown window (8 additional weeks)
MIN_WEEK_FOR_MARKDOWN = 12


def load_data():
    skus = pd.read_csv(os.path.join(DATA_DIR, "sku_master.csv"))
    sales = pd.read_csv(os.path.join(DATA_DIR, "sku_weekly_sales.csv"))
    return skus, sales


def identify_candidates(skus):
    """Find SKUs with sell-through < 65% that are 12+ weeks in."""
    candidates = skus[
        (skus["sell_through_pct"] < 0.65) &
        (skus["weeks_on_sale"] >= MIN_WEEK_FOR_MARKDOWN)
    ].copy()
    return candidates


def optimize_markdown(sku, sales_df):
    """Find optimal (week, discount) to maximize total revenue."""
    sku_sales = sales_df[sales_df["sku_id"] == sku["sku_id"]].sort_values("week_number")
    if sku_sales.empty:
        return None

    last_week = sku_sales["week_number"].max()
    current_velocity = sku_sales.tail(4)["units_sold"].mean()
    total_sold = sku["total_sold"]
    remaining = sku["total_produced"] - total_sold
    price = sku["retail_price"]

    # Revenue already earned at full price
    full_price_revenue = total_sold * price

    best_result = None
    best_total_revenue = 0

    # Markdown happens in weeks 25-32 (post-season clearance window)
    for md_week in range(SELLING_PERIOD_END + 1, MARKDOWN_WINDOW_END + 1):
        weeks_remaining = MARKDOWN_WINDOW_END - md_week + 1

        for discount, lift in LIFT_FACTORS.items():
            discounted_price = price * (1 - discount)
            lifted_velocity = current_velocity * lift
            projected_units = min(remaining, int(lifted_velocity * weeks_remaining))
            total_revenue = full_price_revenue + (projected_units * discounted_price)
            final_sell_through = (total_sold + projected_units) / sku["total_produced"]

            if total_revenue > best_total_revenue:
                best_total_revenue = total_revenue
                best_result = {
                    "sku_id": sku["sku_id"],
                    "product_name": sku["product_name"],
                    "category": sku["category"],
                    "retail_price": price,
                    "current_sell_through": round(sku["sell_through_pct"], 4),
                    "risk_level": sku["risk_level"],
                    "recommended_markdown_week": md_week,
                    "recommended_discount_pct": discount,
                    "projected_revenue_full_price": round(full_price_revenue, 2),
                    "projected_revenue_with_markdown": round(total_revenue, 2),
                    "revenue_uplift": round(total_revenue - full_price_revenue, 2),
                    "projected_final_sell_through": round(final_sell_through, 4),
                }

    return best_result


def compute_brand_dilution(recommendations, total_skus):
    """Calculate brand dilution metrics."""
    n = len(recommendations)
    pct_marked_down = n / total_skus
    if n == 0:
        print(f"\nBrand Dilution Metrics:")
        print(f"  No markdown candidates found.")
        return
    avg_depth = recommendations["recommended_discount_pct"].mean()
    full_price_rev = recommendations["projected_revenue_full_price"].sum()
    total_rev = recommendations["projected_revenue_with_markdown"].sum()
    full_price_pct = full_price_rev / total_rev if total_rev > 0 else 1.0

    print(f"\nBrand Dilution Metrics:")
    print(f"  SKUs marked down: {n}/{total_skus} ({pct_marked_down:.1%}) [target <30%]")
    print(f"  Avg markdown depth: {avg_depth:.1%} [target <25%]")
    print(f"  Full-price revenue %: {full_price_pct:.1%}")


def main():
    print("Loading data...")
    skus, sales = load_data()

    print("Identifying markdown candidates...")
    candidates = identify_candidates(skus)
    print(f"  Found {len(candidates)} candidates (sell-through < 65% at week 12+)")

    print("Optimizing markdown timing and depth...")
    results = []
    for _, sku in candidates.iterrows():
        result = optimize_markdown(sku, sales)
        if result:
            results.append(result)

    recommendations = pd.DataFrame(results)
    out_path = os.path.join(DATA_DIR, "markdown_recommendations.csv")
    recommendations.to_csv(out_path, index=False)
    print(f"\nmarkdown_recommendations.csv: {len(recommendations)} rows -> {out_path}")

    compute_brand_dilution(recommendations, len(skus))


if __name__ == "__main__":
    main()
