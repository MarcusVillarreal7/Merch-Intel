import { useEffect, useState } from "react";

const STORAGE_KEY = "merch-intel-intro-seen-v1";

const PIPELINE_STEPS = [
  {
    step: "1",
    title: "Data Generation",
    detail:
      "120 SKUs and 2,688 weekly sales rows are synthesized across 5 luxury categories with realistic pricing, demand decay, and risk labels.",
  },
  {
    step: "2",
    title: "Demand Forecasting",
    detail:
      "An XGBoost model builds 12-week SKU forecasts with 95% confidence intervals and writes 1,440 forecast rows.",
  },
  {
    step: "3",
    title: "Markdown Optimization",
    detail:
      "At-risk SKUs are evaluated for optimal markdown timing and depth, producing 30 recommendations and brand dilution metrics.",
  },
  {
    step: "4",
    title: "Regional Analysis",
    detail:
      "SKU x region performance is aggregated into over-index scores, generating 470 regional insight rows.",
  },
  {
    step: "5",
    title: "Database and API",
    detail:
      "CSV outputs are loaded into PostgreSQL and exposed through 9 API endpoints for category, forecast, markdown, regional, and SKU views.",
  },
  {
    step: "6",
    title: "Dashboard Rendering",
    detail:
      "Five dashboard tabs visualize the outputs through KPI cards, charts, heatmaps, and sortable tables.",
  },
];

const TABS = [
  { name: "Category Performance", desc: "Revenue, sell-through, margin, and overproduction risk by category" },
  { name: "Demand Forecast", desc: "SKU-level 12-week projections with confidence bands" },
  { name: "Markdown Optimization", desc: "Recommended markdown week and depth with revenue uplift" },
  { name: "Regional Style Mix", desc: "Heatmap and over-indexed styles across 4 regions" },
  { name: "SKU Explorer", desc: "Filterable and sortable SKU table with pagination" },
];

const TECH = [
  "Python",
  "XGBoost",
  "scikit-learn",
  "PostgreSQL",
  "Express",
  "React",
  "TypeScript",
  "Recharts",
  "Tailwind CSS",
];

export default function WelcomeModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const hasSeenIntro = window.localStorage.getItem(STORAGE_KEY);
    if (!hasSeenIntro) setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleClose = () => {
    window.localStorage.setItem(STORAGE_KEY, "true");
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Merch Intel"
    >
      <div
        className="animate-fade-in relative w-full max-w-3xl mx-4 bg-bg-card border border-border rounded-xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-text-muted hover:text-text-primary transition-colors z-10"
          aria-label="Close"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="px-8 pt-8 pb-4">
          <h1 className="text-2xl font-semibold tracking-widest text-gold uppercase">Merch Intel</h1>
          <p className="text-sm text-text-secondary mt-1">Merchandising Intelligence Dashboard</p>
          <p className="text-xs text-text-muted mt-3 leading-relaxed">
            This project simulates an end-to-end merchandising analytics workflow: synthetic SKU and sales generation,
            ML forecasting, markdown optimization, regional style analysis, database loading, and dashboard reporting.
          </p>
          <p className="text-xs text-text-muted mt-1">All data is synthetic. Built as a portfolio project.</p>
        </div>

        <div className="px-8 pb-4">
          <h3 className="text-xs text-text-muted uppercase tracking-wider mb-3">How It Works</h3>
          <div className="space-y-2.5">
            {PIPELINE_STEPS.map((step) => (
              <div key={step.step} className="flex items-start gap-3">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-gold/15 border border-gold/30 flex items-center justify-center shrink-0">
                  <span className="text-[10px] font-semibold text-gold">{step.step}</span>
                </span>
                <div>
                  <span className="text-sm font-medium text-text-primary">{step.title}</span>
                  <p className="text-xs text-text-muted mt-0.5 leading-relaxed">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-8 pb-4">
          <h3 className="text-xs text-text-muted uppercase tracking-wider mb-3">5 Dashboard Views</h3>
          <div className="space-y-2">
            {TABS.map((tab) => (
              <div key={tab.name} className="flex items-start gap-3">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                <div>
                  <span className="text-sm font-medium text-text-primary">{tab.name}</span>
                  <span className="text-xs text-text-muted ml-2">{tab.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-8 pb-4">
          <h3 className="text-xs text-text-muted uppercase tracking-wider mb-2">Built With</h3>
          <div className="flex flex-wrap gap-2">
            {TECH.map((item) => (
              <span key={item} className="text-xs px-2.5 py-1 rounded-full border border-border text-text-secondary">
                {item}
              </span>
            ))}
            <span className="text-xs px-2.5 py-1 rounded-full border border-border text-text-secondary">120 SKUs</span>
            <span className="text-xs px-2.5 py-1 rounded-full border border-border text-text-secondary">9 API Endpoints</span>
          </div>
        </div>

        <div className="px-8 pb-8 pt-4">
          <button
            onClick={handleClose}
            className="w-full py-3 rounded-lg bg-gold text-bg-primary font-semibold text-sm tracking-wide hover:bg-gold-light transition-colors"
          >
            Continue to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

