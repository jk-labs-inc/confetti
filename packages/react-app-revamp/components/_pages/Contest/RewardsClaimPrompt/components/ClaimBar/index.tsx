import RewardsCoin from "@components/UI/RewardsSticker/components/RewardsCoin";
import ScaleToFit from "@components/UI/ScaleToFit";
import { useMobileNavSlot } from "@hooks/useMobileNavSlot";
import { motion, useReducedMotion } from "motion/react";
import { FC } from "react";
import ReactDOM from "react-dom";
import { CLAIM_PROMPT_COPY } from "../../copy";

interface ClaimBarProps {
  amountLabel: string;
  reason: string;
  isClaiming: boolean;
  onClaim: () => void;
}

const ClaimBar: FC<ClaimBarProps> = ({ amountLabel, reason, isClaiming, onClaim }) => {
  const slot = useMobileNavSlot();
  const prefersReducedMotion = useReducedMotion();

  if (!slot) return null;

  return ReactDOM.createPortal(
    <motion.div
      className="mx-3 mb-2 flex items-center gap-3 rounded-2xl border border-primary-8 bg-neutral-2 py-2.5 pl-4 pr-3"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <span className="mr-2.5 shrink-0">
        <RewardsCoin size="stat" isMuted={false} spinId={null} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate text-[12px] leading-none text-neutral-12">{reason}</p>
        <ScaleToFit>
          <p className="flex items-baseline gap-1.5 whitespace-nowrap leading-none">
            <span className="font-sabo-filled text-[20px] text-primary-10">{amountLabel}</span>
            <span className="text-[13px] font-bold text-neutral-11">{CLAIM_PROMPT_COPY.toClaim}</span>
          </p>
        </ScaleToFit>
      </div>
      <button
        type="button"
        onClick={onClaim}
        disabled={isClaiming}
        className="h-11 shrink-0 rounded-full bg-gradient-purple px-6 text-[16px] font-bold text-true-black transition-opacity disabled:opacity-50"
      >
        {isClaiming ? CLAIM_PROMPT_COPY.claiming : CLAIM_PROMPT_COPY.claim}
      </button>
    </motion.div>,
    slot,
  );
};

export default ClaimBar;
