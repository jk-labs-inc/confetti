import { motion } from "motion/react";
import { FC } from "react";
import { SprinkleBit } from "../../types";
import RewardsTabSprinkles from "../RewardsTabSprinkles";

interface RewardsTabClaimProps {
  amountLabel: string;
}

const TAB_BITS: SprinkleBit[] = [
  { className: "left-[12%] -top-1.5 size-[5px] bg-negative-11", delayS: 0, durationS: 5 },
  { className: "left-[54%] -top-2.5 size-1.5 bg-positive-18", delayS: 0.9, durationS: 6.5 },
  { className: "left-[104%] -top-1 size-[5px] bg-positive-11", delayS: 1.8, durationS: 5.5 },
];

const CLAIM_BITS: SprinkleBit[] = [
  { className: "left-[34%] -top-2.5 size-1.5 bg-secondary-11", delayS: 2.7, durationS: 7 },
  { className: "left-[70%] -top-1.5 size-[5px] bg-positive-11", delayS: 3.6, durationS: 5 },
  { className: "left-[99%] -top-0.5 size-[5px] bg-positive-18", delayS: 4.5, durationS: 6 },
];

const RewardsTabClaim: FC<RewardsTabClaimProps> = ({ amountLabel }) => (
  <>
    <RewardsTabSprinkles bits={TAB_BITS} />
    <motion.span
      className="absolute inset-y-0 left-full hidden md:flex items-center gap-1.5 pl-3 whitespace-nowrap text-[20px] font-bold text-primary-10"
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      claim {amountLabel}
      <span aria-hidden="true" className="motion-safe:animate-nudge-right">
        ›
      </span>
      <RewardsTabSprinkles bits={CLAIM_BITS} />
    </motion.span>
  </>
);

export default RewardsTabClaim;
