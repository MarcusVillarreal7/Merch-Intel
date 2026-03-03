"""
Generate synthetic merchandising data for Merch-Intel.
Produces: sku_master.csv (120 rows) and sku_weekly_sales.csv (~2,500 rows)
"""
import csv
import random
import os
import math

random.seed(42)

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "csvs")
os.makedirs(OUTPUT_DIR, exist_ok=True)

# --- Category definitions ---
CATEGORIES = {
    "RTW": {
        "price_range": (890, 3490),
        "sub_categories": ["Jackets", "Shirts", "Knitwear", "Outerwear", "Pants", "Hoodies"],
        "names": [
            "Bone Logo Hoodie", "MA-1 Bomber Jacket", "Cashmere Crew Knit",
            "Shotgun Distressed Shirt", "Logo Appliqué Track Jacket", "Mohair Cardigan",
            "Palm Tree Silk Shirt", "Paisley Track Pants", "Leather Varsity Jacket",
            "Dragon Embroidered Hoodie", "Tie-Dye Crew Sweatshirt", "Crystal Denim Trucker",
            "Logo Stripe Track Jacket", "Distressed Mohair Sweater", "Sunset Ombré Hoodie",
            "Skeleton Bones Jacket", "Logo Patch Cardigan", "Baroque Print Shirt",
            "Double Layer Tee", "Camo Cargo Pant", "Reversible Bomber",
            "Logo Rib Knit Polo", "Leather Panel Hoodie", "Artpatch Overshirt",
        ],
        "decay_rate": 0.06,
    },
    "Footwear": {
        "price_range": (490, 1290),
        "sub_categories": ["Sneakers", "Boots", "Slides", "High-Tops", "Low-Tops", "Chelsea Boots"],
        "names": [
            "Skel-Top High Sneaker", "MA Court Low", "Bone Runner",
            "Stars Court Low", "Skel-Top Slip-On", "Stadium Boot",
            "Micro Stadium Sneaker", "Classic Low Patent", "Skel-Top Mid",
            "Bandana Chain Boot", "Stars Low Canvas", "MA Runner Mesh",
            "Skel-Toe Slide", "Court Hi Leather", "Bone Runner Mesh",
            "MA-1 Platform Sneaker", "Drip Low Suede", "Skeleton Chelsea Boot",
            "Sunset Gradient High", "Classic Court Canvas", "Baroque Slide",
            "Logo Strap Runner", "Crystal Skel-Top", "Stars Hi Nubuck",
        ],
        "decay_rate": 0.05,
    },
    "Leather Goods": {
        "price_range": (1290, 2990),
        "sub_categories": ["Bags", "Wallets", "Belts", "Pouches", "Cardholders", "Backpacks"],
        "names": [
            "MA Nappa Clutch", "Bone Logo Belt", "Micro Stadium Bag",
            "Cassette Crossbody", "Logo Buckle Belt", "Stadium Backpack",
            "Chain Link Wallet", "Envelope Cardholder", "MA Duffle Bag",
            "Bandana Print Pouch", "Studded Leather Belt", "Mini Crossbody Bag",
            "Zip-Around Wallet", "Logo Plate Cardholder", "Croc-Embossed Clutch",
            "Skeleton Key Pouch", "Logo Strap Backpack", "Chain Mail Wristlet",
            "Distressed Leather Tote", "Stadium Mini Bag", "Bone Charm Belt",
            "Bi-Fold Logo Wallet", "Nappa Zip Pouch", "Art Patch Weekender",
        ],
        "decay_rate": 0.04,
    },
    "Accessories": {
        "price_range": (290, 990),
        "sub_categories": ["Hats", "Scarves", "Jewelry", "Sunglasses", "Keychains", "Phone Cases"],
        "names": [
            "MA Trucker Hat", "Bone Logo Cap", "Bandana Silk Scarf",
            "Skeleton Key Ring", "Logo Chain Necklace", "Aviator Sunglasses",
            "Beanie Logo Knit", "Paisley Pocket Square", "Crystal Bracelet",
            "Logo Phone Case", "Stars Snapback", "Tie-Dye Bucket Hat",
            "Logo Ring Silver", "Leather Keychain", "Embroidered Visor",
            "Chain Link Bracelet", "Logo Enamel Pin Set", "Cashmere Logo Scarf",
            "Shield Sunglasses", "Bone Charm Necklace", "Logo AirPod Case",
            "Dragon Embroidered Cap", "Silk Logo Bandana", "Crystal Stud Earrings",
        ],
        "decay_rate": 0.08,
    },
    "Denim": {
        "price_range": (590, 1490),
        "sub_categories": ["Skinny", "Straight", "Relaxed", "Shorts", "Flared", "Stacked"],
        "names": [
            "MX-1 Leather Jean", "Stack Skinny Jean", "Shotgun Distressed Jean",
            "MX-2 Patch Jean", "Crystal Slim Jean", "Broken Straight Jean",
            "Thrasher Plus Jean", "Stack Flared Jean", "Bandana Art Jean",
            "MX-1 Suede Patch Jean", "Snake Patch Skinny", "Varsity Logo Jean",
            "Shotgun Relaxed Jean", "MX-3 Cargo Jean", "Palm Print Denim Short",
            "Stacked Logo Jean", "Baroque Slim Jean", "Bone Embroidered Jean",
            "Distressed Denim Short", "Carpenter Wide Jean", "Crystal Stack Jean",
            "MX-1 Classic Indigo", "Tie-Dye Skinny Jean", "Dragon Patch Jean",
        ],
        "decay_rate": 0.055,
    },
}

SEASONS = ["FW25", "SS25", "Pre-Fall 25", "Resort 25"]
REGIONS = ["North America", "Europe", "APAC", "Middle East"]
REGION_WEIGHTS = [0.38, 0.30, 0.21, 0.11]
CHANNELS = ["Boutique", "E-Commerce", "Wholesale", "Outlet"]
CHANNEL_WEIGHTS = [0.45, 0.30, 0.20, 0.05]

NUM_WEEKS = 24  # Total selling weeks


def generate_sku_master():
    """Generate 120 SKUs across 5 categories."""
    skus = []
    sku_counter = 1

    for cat_name, cat_info in CATEGORIES.items():
        for i in range(24):
            sku_id = f"AMR-{cat_name[:3].upper()}-{sku_counter:04d}"
            sub_cat = cat_info["sub_categories"][i % len(cat_info["sub_categories"])]
            price_lo, price_hi = cat_info["price_range"]
            retail_price = round(random.randint(price_lo // 10, price_hi // 10) * 10)
            margin_pct = round(random.uniform(0.65, 0.78), 3)
            cost_price = round(retail_price * (1 - margin_pct))
            total_produced = random.randint(200, 1000)
            season = SEASONS[i % len(SEASONS)]
            launch_week = random.choice([1, 1, 1, 2, 2, 3])  # Most launch early

            skus.append({
                "sku_id": sku_id,
                "product_name": cat_info["names"][i],
                "category": cat_name,
                "sub_category": sub_cat,
                "season": season,
                "retail_price": retail_price,
                "cost_price": cost_price,
                "margin_pct": margin_pct,
                "total_produced": total_produced,
                "launch_week": launch_week,
            })
            sku_counter += 1

    return skus


def generate_weekly_sales(skus):
    """Generate weekly sales data with realistic demand curves."""
    weekly_rows = []

    for sku in skus:
        cat = sku["category"]
        decay = CATEGORIES[cat]["decay_rate"]
        produced = sku["total_produced"]
        price = sku["retail_price"]
        launch = sku["launch_week"]

        # Determine if this SKU is a fast or slow seller
        is_fast_seller = random.random() < 0.35  # 35% are signature/fast
        target_sell_through = random.uniform(0.82, 0.95) if is_fast_seller else random.uniform(0.45, 0.70)

        # Calculate base weekly velocity to hit target sell-through
        total_target_units = int(produced * target_sell_through)
        cumulative = 0

        for week in range(launch, NUM_WEEKS + 1):
            weeks_since = week - launch + 1
            remaining = produced - cumulative
            if remaining <= 0:
                break

            # Exponential decay with noise
            base_velocity = (total_target_units / 10) * math.exp(-decay * weeks_since)
            # Add randomness
            noise = random.gauss(1.0, 0.15)
            weekly_units = max(0, int(base_velocity * noise))
            weekly_units = min(weekly_units, remaining)

            if weekly_units == 0 and weeks_since > 4:
                weekly_units = random.randint(0, max(1, int(remaining * 0.05)))

            cumulative += weekly_units

            # Assign region and channel
            region = random.choices(REGIONS, weights=REGION_WEIGHTS, k=1)[0]
            channel = random.choices(CHANNELS, weights=CHANNEL_WEIGHTS, k=1)[0]

            weekly_rows.append({
                "sku_id": sku["sku_id"],
                "week_number": week,
                "units_sold": weekly_units,
                "cumulative_sold": cumulative,
                "sell_through_pct": round(cumulative / produced, 4),
                "revenue": round(weekly_units * price, 2),
                "region": region,
                "channel": channel,
            })

        # Backfill final stats into SKU
        sku["total_sold"] = cumulative
        sku["sell_through_pct"] = round(cumulative / produced, 4)
        sku["weeks_on_sale"] = min(NUM_WEEKS, NUM_WEEKS - launch + 1)
        sku["velocity_per_week"] = round(cumulative / max(1, sku["weeks_on_sale"]), 2)
        sku["total_revenue"] = round(cumulative * price, 2)

        # Risk classification
        if sku["sell_through_pct"] < 0.50:
            sku["risk_level"] = "High"
        elif sku["sell_through_pct"] < 0.65:
            sku["risk_level"] = "Medium"
        else:
            sku["risk_level"] = "Low"

    return weekly_rows


def write_csv(filename, rows, fieldnames):
    path = os.path.join(OUTPUT_DIR, filename)
    with open(path, "w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)
    print(f"  {filename}: {len(rows)} rows -> {path}")


def main():
    print("Generating merchandise data...")

    skus = generate_sku_master()
    weekly_sales = generate_weekly_sales(skus)

    sku_fields = [
        "sku_id", "product_name", "category", "sub_category", "season",
        "retail_price", "cost_price", "margin_pct", "total_produced",
        "launch_week", "total_sold", "sell_through_pct", "weeks_on_sale",
        "velocity_per_week", "total_revenue", "risk_level",
    ]
    write_csv("sku_master.csv", skus, sku_fields)

    sales_fields = [
        "sku_id", "week_number", "units_sold", "cumulative_sold",
        "sell_through_pct", "revenue", "region", "channel",
    ]
    write_csv("sku_weekly_sales.csv", weekly_sales, sales_fields)

    # Print summary
    print(f"\nSummary:")
    print(f"  Total SKUs: {len(skus)}")
    print(f"  Weekly sales rows: {len(weekly_sales)}")
    for cat in CATEGORIES:
        cat_skus = [s for s in skus if s["category"] == cat]
        avg_st = sum(s["sell_through_pct"] for s in cat_skus) / len(cat_skus)
        at_risk = sum(1 for s in cat_skus if s["risk_level"] in ("High", "Medium"))
        print(f"  {cat}: avg sell-through {avg_st:.1%}, at-risk SKUs: {at_risk}")


if __name__ == "__main__":
    main()
