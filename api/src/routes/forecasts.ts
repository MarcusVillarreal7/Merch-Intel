import { Router } from "express";
import pg from "pg";

const router = Router();
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

router.get("/matrix", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        s.sku_id, s.product_name, s.category, s.retail_price,
        s.sell_through_pct, s.velocity_per_week, s.risk_level,
        s.total_sold, s.total_produced
      FROM sku_master s
      ORDER BY s.category, s.velocity_per_week DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

router.get("/:skuId", async (req, res) => {
  try {
    const { skuId } = req.params;
    const [forecasts, skuInfo] = await Promise.all([
      pool.query(
        `SELECT * FROM sku_forecasts WHERE sku_id = $1 ORDER BY week_number`,
        [skuId]
      ),
      pool.query(
        `SELECT * FROM sku_master WHERE sku_id = $1`,
        [skuId]
      ),
    ]);
    res.json({
      sku: skuInfo.rows[0] || null,
      forecasts: forecasts.rows,
    });
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
