import { motion } from "motion/react";
import { FC } from "react";
import { SprinkleBit } from "../../types";
import RewardsTabSprinkles from "../RewardsTabSprinkles";

interface RewardsTabClaimProps {
  amountLabel: string;
}

const CLAIM_BITS: SprinkleBit[] = [
  { className: "left-[4%] -top-1.5 size-[5px] bg-negative-11", delayS: 0, durationS: 5 },
  { className: "left-[24%] -top-2.5 size-1.5 bg-positive-18", delayS: 0.9, durationS: 6.5 },
  { className: "left-[43%] -top-1 size-[5px] bg-positive-11", delayS: 1.8, durationS: 5.5 },
  { className: "left-[62%] -top-2.5 size-1.5 bg-secondary-11", delayS: 2.7, durationS: 7 },
  { className: "left-[82%] -top-1.5 size-[5px] bg-positive-11", delayS: 3.6, durationS: 5 },
  { className: "left-[100%] -top-0.5 size-[5px] bg-positive-18", delayS: 4.5, durationS: 6 },
];

const RewardsTabClaim: FC<RewardsTabClaimProps> = ({ amountLabel }) => (
  <motion.span
    className="relative hidden md:block whitespace-nowrap font-bold text-primary-10"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.25, ease: "easeOut" }}
  >
    claim {amountLabel}
    <RewardsTabSprinkles bits={CLAIM_BITS} />
  </motion.span>
);

export default RewardsTabClaim;
