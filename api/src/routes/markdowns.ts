import { Router } from "express";
import pg from "pg";

const router = Router();
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

router.get("/", async (_req, res) => {
  try {
    const [recommendations, dilution] = await Promise.all([
      pool.query(`SELECT * FROM markdown_recommendations ORDER BY risk_level, revenue_uplift DESC`),
      pool.query(`
        SELECT
          (SELECT COUNT(*) FROM sku_master) as total_skus,
          COUNT(*) as markdown_candidates,
          ROUND(COUNT(*)::numeric / (SELECT COUNT(*) FROM sku_master) * 100, 1) as pct_marked_down,
          ROUND(AVG(recommended_discount_pct) * 100, 1) as avg_markdown_depth,
          ROUND(
            SUM(projected_revenue_full_price) / NULLIF(SUM(projected_revenue_with_markdown), 0) * 100,
            1
          ) as full_price_revenue_pct
        FROM markdown_recommendations
      `),
    ]);
    res.json({
      recommendations: recommendations.rows,
      dilution: dilution.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
