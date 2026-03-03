import { Router } from "express";
import pg from "pg";

const router = Router();
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

router.get("/", async (req, res) => {
  try {
    const {
      category,
      risk,
      season,
      sort = "sku_id",
      order = "asc",
      page = "1",
      limit = "30",
    } = req.query;

    const conditions: string[] = [];
    const params: (string | number)[] = [];
    let paramIdx = 1;

    if (category && category !== "All") {
      conditions.push(`category = $${paramIdx++}`);
      params.push(category as string);
    }
    if (risk && risk !== "All") {
      conditions.push(`risk_level = $${paramIdx++}`);
      params.push(risk as string);
    }
    if (season && season !== "All") {
      conditions.push(`season = $${paramIdx++}`);
      params.push(season as string);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const allowedSorts = [
      "sku_id", "product_name", "category", "retail_price",
      "sell_through_pct", "velocity_per_week", "total_revenue", "risk_level",
    ];
    const sortCol = allowedSorts.includes(sort as string) ? sort : "sku_id";
    const sortDir = (order as string).toLowerCase() === "desc" ? "DESC" : "ASC";
    const pageNum = Math.max(1, parseInt(page as string));
    const lim = Math.min(100, parseInt(limit as string));
    const offset = (pageNum - 1) * lim;

    const [data, count] = await Promise.all([
      pool.query(
        `SELECT * FROM sku_master ${where} ORDER BY ${sortCol} ${sortDir} LIMIT ${lim} OFFSET ${offset}`,
        params
      ),
      pool.query(`SELECT COUNT(*) FROM sku_master ${where}`, params),
    ]);

    res.json({
      data: data.rows,
      total: parseInt(count.rows[0].count),
      page: pageNum,
      totalPages: Math.ceil(parseInt(count.rows[0].count) / lim),
    });
  } catch (err) {
    res.status(500).json({ error: "Database error" });
  }
});

export default router;
