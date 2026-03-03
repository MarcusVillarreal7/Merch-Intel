interface RiskCardProps {
  category: string;
  remainingUnits: number;
  pctUnsold: number;
  revenueAtRisk: number;
}

export default function RiskCard({ category, remainingUnits, pctUnsold, revenueAtRisk }: RiskCardProps) {
  const riskColor = pctUnsold > 40 ? "text-red" : pctUnsold > 25 ? "text-amber" : "text-green";

  return (
    <div className="bg-bg-card border border-border rounded-lg p-5 hover:border-gold-dim transition-colors">
      <p className="text-sm font-medium text-text-primary mb-3">{category}</p>
      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-text-muted">Remaining Units</span>
          <span className="text-text-secondary">{remainingUnits.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-text-muted">% Unsold</span>
          <span className={riskColor}>{pctUnsold.toFixed(1)}%</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-text-muted">$ at Risk</span>
          <span className="text-text-secondary">${(revenueAtRisk / 1000).toFixed(0)}K</span>
        </div>
      </div>
    </div>
  );
}
