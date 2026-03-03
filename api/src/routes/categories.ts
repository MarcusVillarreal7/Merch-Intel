import { Router } from "express";
import pg from "pg";

const router = Router();
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

router.get("/", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        category,
        SUM(total_revenue) as total_revenue,
        ROUND(AVG(sell_through_pct) * 100, 1) as avg_sell_through,
        ROUND(AVG(margin_pct) * 100, 1) as avg_margin,
        COUNT(*) as total_skus,
        SUM(CASE WHEN risk_level IN ('High', 'Medium') THEN 1 ELSE 0 END) as at_risk_skus,
        ROUND(AVG(velocity_per_week), 1) as avg_velocity,
        SUM(total_produced - total_sold) as remaining_units,
        ROUND(AVG(1 - sell_through_pct) * 100, 1) as pct_unsold,
        SUM((total_produced - total_sold) * retail_price) as revenue_at_risk
      FROM sku_master
      GROUP BY category
      ORDER BY total_revenue DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

router.get("/overproduction", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        category,
        SUM(total_produced - total_sold) as remaining_units,
        ROUND(AVG(1 - sell_through_pct) * 100, 1) as pct_unsold,
        SUM((total_produced - total_sold) * retail_price) as revenue_at_risk
      FROM sku_master
      GROUP BY category
      ORDER BY revenue_at_risk DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
