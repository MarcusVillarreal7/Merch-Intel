import { Router } from "express";
import pg from "pg";

const router = Router();
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

router.get("/", async (_req, res) => {
  try {
    const [overview, heatmap] = await Promise.all([
      pool.query(`
        SELECT
          region,
          SUM(revenue) as total_revenue,
          ROUND(AVG(sell_through_pct) * 100, 1) as avg_sell_through,
          MODE() WITHIN GROUP (ORDER BY category) as top_category
        FROM regional_style_performance
        GROUP BY region
        ORDER BY total_revenue DESC
      `),
      pool.query(`
        SELECT
          category, region,
          ROUND(AVG(sell_through_pct) * 100, 1) as avg_sell_through,
          ROUND(AVG(over_index_score), 2) as avg_over_index
        FROM regional_style_performance
        GROUP BY category, region
        ORDER BY category, region
      `),
    ]);
    res.json({
      overview: overview.rows,
      heatmap: heatmap.rows,
    });
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

router.get("/top-overindex", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT * FROM regional_style_performance
      WHERE over_index_score > 1.2
      ORDER BY region, over_index_score DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
