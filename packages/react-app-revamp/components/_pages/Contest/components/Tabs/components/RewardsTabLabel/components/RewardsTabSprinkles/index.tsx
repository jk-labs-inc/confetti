import { FC } from "react";
import { SprinkleBit } from "../../types";

interface RewardsTabSprinklesProps {
  bits: SprinkleBit[];
}

const RewardsTabSprinkles: FC<RewardsTabSprinklesProps> = ({ bits }) => (
  <span aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
    {bits.map(({ className, delayS, durationS }) => (
      <span
        key={className}
        className={`absolute rotate-45 motion-safe:animate-confetti-spark ${className}`}
        style={{ animationDelay: `${delayS}s`, animationDuration: `${durationS}s` }}
      />
    ))}
  </span>
);

export default RewardsTabSprinkles;
