interface MetricCardProps {
  label: string;
  value: string;
  valueClass?: string;
  barPct?: number;
  barColor?: string;
}

export const MetricCard = ({ label, value, valueClass = "text-foreground", barPct, barColor }: MetricCardProps) => (
  <div className="glass-card rounded-xl p-3.5 flex flex-col gap-1.5">
    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
    <p className={`text-xl font-mono-data font-bold leading-none ${valueClass}`}>{value}</p>
    {barPct !== undefined && barColor && (
      <div className="metric-bar mt-0.5">
        <div className={`metric-bar-fill ${barColor}`} style={{ width: `${Math.min(barPct, 100)}%`, opacity: 0.75 }} />
      </div>
    )}
  </div>
);
