import type { RiskLevel } from "@/data/vaultAlgos";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const riskConfig: Record<RiskLevel, { bg: string; text: string; dot: string }> = {
  Low: { bg: "bg-gain/10", text: "text-gain", dot: "bg-gain" },
  Medium: { bg: "bg-warn/10", text: "text-warn", dot: "bg-warn" },
  High: { bg: "bg-loss/10", text: "text-loss", dot: "bg-loss" },
};

export const RiskBadge = ({ risk }: { risk: RiskLevel }) => {
  const cfg = riskConfig[risk];
  return (
    <Tooltip>
      <TooltipTrigger>
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${cfg.bg} ${cfg.text}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} animate-pulse-glow`} />
          {risk}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        <p className="text-xs max-w-[200px]">Risk level based on historical volatility and drawdown behaviour.</p>
      </TooltipContent>
    </Tooltip>
  );
};
