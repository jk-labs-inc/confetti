import useClaimableRewards from "@hooks/useClaimableRewards";
import { FC } from "react";
import ClaimPromptContent from "./components/ClaimPromptContent";

const RewardsClaimPrompt: FC = () => {
  const claimableRewards = useClaimableRewards();

  if (claimableRewards.distributions.length === 0) return null;

  return <ClaimPromptContent {...claimableRewards} />;
};

export default RewardsClaimPrompt;
