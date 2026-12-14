import { useNextPriceUpdate } from "@hooks/useNextPriceUpdate";
import {
  formatPriceUpdateInterval,
  formatTimeToPriceUpdate,
  hasUpcomingPriceUpdate,
} from "lib/priceCurve/updateTiming";
import { FC } from "react";

const PriceUpdateCountdown: FC = () => {
  const { secondsUntilNextUpdate, votingTimeLeft, percentage, phase, updateIntervalSeconds, isLoading } =
    useNextPriceUpdate();

  if (isLoading || phase === "after") return null;
  if (phase === "before" && updateIntervalSeconds <= 0) return null;
  if (phase === "during" && !hasUpcomingPriceUpdate({ votingTimeLeft, updateIntervalSeconds })) return null;

  const percentageText = percentage && !percentage.isBelowThreshold ? `${percentage.percentageIncrease}% ` : "";
  const text =
    phase === "during"
      ? `▲ ${percentageText}in ${formatTimeToPriceUpdate(secondsUntilNextUpdate, "s")}`
      : `every ${formatPriceUpdateInterval(updateIntervalSeconds, "s")}`;

  return <span className="text-[11px] font-semibold text-positive-11 whitespace-nowrap tabular-nums">{text}</span>;
};

export default PriceUpdateCountdown;
