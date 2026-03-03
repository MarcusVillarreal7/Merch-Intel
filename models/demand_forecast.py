"""
Demand Forecasting Model — XGBoost 12-week forecast per SKU.
Reads: sku_master.csv, sku_weekly_sales.csv
Produces: sku_forecasts.csv (~1,440 rows)
"""
import pandas as pd
import numpy as np
from xgboost import XGBRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
from sklearn.preprocessing import LabelEncoder
import os
import warnings
warnings.filterwarnings("ignore")

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data", "csvs")

def load_data():
    skus = pd.read_csv(os.path.join(DATA_DIR, "sku_master.csv"))
    sales = pd.read_csv(os.path.join(DATA_DIR, "sku_weekly_sales.csv"))
    return skus, sales

def build_features(skus, sales):
    """Build feature matrix from weekly sales data."""
    # Merge SKU info
    df = sales.merge(skus[["sku_id", "category", "season", "retail_price",
                           "total_produced", "margin_pct", "launch_week"]], on="sku_id")

    # Derived features
    df["weeks_since_launch"] = df["week_number"] - df["launch_week"] + 1
    df["units_on_hand"] = df["total_produced"] - df["cumulative_sold"] + df["units_sold"]
    df["pct_remaining"] = df["units_on_hand"] / df["total_produced"]

    # Price tier
    df["price_tier"] = pd.cut(df["retail_price"],
                              bins=[0, 500, 1000, 2000, 4000],
                              labels=[1, 2, 3, 4]).astype(int)

    # Trailing 4-week velocity (rolling average of units_sold)
    df = df.sort_values(["sku_id", "week_number"])
    df["trailing_4wk_velocity"] = (
        df.groupby("sku_id")["units_sold"]
        .transform(lambda x: x.rolling(4, min_periods=1).mean())
    )

    # Encode categoricals
    le_cat = LabelEncoder()
    le_season = LabelEncoder()
    le_region = LabelEncoder()
    df["category_enc"] = le_cat.fit_transform(df["category"])
    df["season_enc"] = le_season.fit_transform(df["season"])
    df["region_enc"] = le_region.fit_transform(df["region"])

    return df

def train_and_forecast(df, skus):
    """Train XGBoost and generate 12-week forecasts."""
    feature_cols = [
        "week_number", "weeks_since_launch", "sell_through_pct",
        "category_enc", "region_enc", "season_enc",
        "trailing_4wk_velocity", "price_tier", "units_on_hand",
        "pct_remaining", "margin_pct",
    ]
    target = "units_sold"

    # Split: train on weeks 1-16, forecast 17-28
    train_mask = df["week_number"] <= 16
    train_df = df[train_mask].copy()

    X_train = train_df[feature_cols]
    y_train = train_df[target]

    # Train main model
    model = XGBRegressor(
        n_estimators=200, max_depth=6, learning_rate=0.1,
        subsample=0.8, colsample_bytree=0.8,
        random_state=42, verbosity=0,
    )
    model.fit(X_train, y_train)

    # Train quantile models for confidence intervals
    model_lower = XGBRegressor(
        n_estimators=200, max_depth=6, learning_rate=0.1,
        objective="reg:quantileerror", quantile_alpha=0.05,
        random_state=42, verbosity=0,
    )
    model_upper = XGBRegressor(
        n_estimators=200, max_depth=6, learning_rate=0.1,
        objective="reg:quantileerror", quantile_alpha=0.95,
        random_state=42, verbosity=0,
    )
    model_lower.fit(X_train, y_train)
    model_upper.fit(X_train, y_train)

    # Evaluate on available test data
    test_mask = df["week_number"] > 16
    if test_mask.any():
        test_df = df[test_mask]
        X_test = test_df[feature_cols]
        y_test = test_df[target]
        y_pred = model.predict(X_test)
        rmse = np.sqrt(mean_squared_error(y_test, y_pred))
        mae = mean_absolute_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)
        print(f"\nModel Accuracy Metrics (test on weeks 17+):")
        print(f"  RMSE: {rmse:.2f}")
        print(f"  MAE:  {mae:.2f}")
        print(f"  R²:   {r2:.4f}")

    # Generate forecasts for weeks 17-28 for all SKUs
    forecast_rows = []
    for _, sku in skus.iterrows():
        sku_sales = df[df["sku_id"] == sku["sku_id"]].sort_values("week_number")
        if sku_sales.empty:
            continue

        last_row = sku_sales.iloc[-1]
        cumulative = last_row["cumulative_sold"]
        trailing_vel = last_row["trailing_4wk_velocity"]

        for fw in range(17, 29):  # 12 forecast weeks
            units_on_hand = max(0, sku["total_produced"] - cumulative)
            pct_remaining = units_on_hand / sku["total_produced"]
            sell_through = cumulative / sku["total_produced"]

            feat = pd.DataFrame([{
                "week_number": fw,
                "weeks_since_launch": fw - sku["launch_week"] + 1,
                "sell_through_pct": sell_through,
                "category_enc": last_row["category_enc"],
                "region_enc": last_row["region_enc"],
                "season_enc": last_row["season_enc"],
                "trailing_4wk_velocity": trailing_vel,
                "price_tier": last_row["price_tier"],
                "units_on_hand": units_on_hand,
                "pct_remaining": pct_remaining,
                "margin_pct": sku["margin_pct"],
            }])

            pred = max(0, model.predict(feat)[0])
            lower = max(0, model_lower.predict(feat)[0])
            upper = max(0, model_upper.predict(feat)[0])

            # Clamp to available inventory
            pred = min(pred, units_on_hand)
            upper = min(upper, units_on_hand)
            lower = min(lower, units_on_hand)

            # Model confidence (higher when sell-through is predictable)
            confidence = min(0.95, 0.6 + sell_through * 0.3)

            forecast_rows.append({
                "sku_id": sku["sku_id"],
                "week_number": fw,
                "predicted_units": round(pred, 1),
                "upper_bound_95": round(upper, 1),
                "lower_bound_95": round(lower, 1),
                "model_confidence": round(confidence, 3),
            })

            # Update cumulative for next week
            cumulative += pred
            trailing_vel = trailing_vel * 0.75 + pred * 0.25

    return pd.DataFrame(forecast_rows)

def main():
    print("Loading data...")
    skus, sales = load_data()

    print("Building features...")
    df = build_features(skus, sales)

    print("Training XGBoost model and generating forecasts...")
    forecasts = train_and_forecast(df, skus)

    out_path = os.path.join(DATA_DIR, "sku_forecasts.csv")
    forecasts.to_csv(out_path, index=False)
    print(f"\nsku_forecasts.csv: {len(forecasts)} rows -> {out_path}")

if __name__ == "__main__":
    main()
