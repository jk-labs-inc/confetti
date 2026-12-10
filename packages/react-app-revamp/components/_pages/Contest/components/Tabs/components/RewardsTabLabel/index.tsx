import { useClaimableAmountLabel } from "@components/_pages/Contest/RewardsClaimPrompt/hooks/useClaimableAmountLabel";
import useClaimableRewards from "@hooks/useClaimableRewards";
import { motion } from "motion/react";
import { FC } from "react";
import RewardsTabClaim from "./components/RewardsTabClaim";

interface RewardsTabLabelProps {
  label: string;
}

const RewardsTabLabel: FC<RewardsTabLabelProps> = ({ label }) => {
  const { distributions, chainName } = useClaimableRewards();
  const amountLabel = useClaimableAmountLabel(distributions, chainName);

  if (distributions.length === 0) return label;

  return (
    <>
      <span className={amountLabel ? "md:hidden" : ""}>{label}</span>
      <motion.span
        className={`absolute -top-1 -right-3 block w-2 h-2 rounded-full bg-negative-9 ${amountLabel ? "md:hidden" : ""}`}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
      />
      {amountLabel && <RewardsTabClaim amountLabel={amountLabel} />}
    </>
  );
};

export default RewardsTabLabel;
