import express from "express";
import cors from "cors";
import categoriesRouter from "./routes/categories.js";
import forecastsRouter from "./routes/forecasts.js";
import markdownsRouter from "./routes/markdowns.js";
import regionalRouter from "./routes/regional.js";
import skusRouter from "./routes/skus.js";

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "merch-intel-api" });
});

app.use("/api/categories", categoriesRouter);
app.use("/api/forecasts", forecastsRouter);
app.use("/api/markdowns", markdownsRouter);
app.use("/api/regional", regionalRouter);
app.use("/api/skus", skusRouter);

app.listen(PORT, () => {
  console.log(`Merch-Intel API running on port ${PORT}`);
});
