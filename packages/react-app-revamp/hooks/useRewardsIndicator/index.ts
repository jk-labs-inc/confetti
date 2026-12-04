import useClaimableRewards from "@hooks/useClaimableRewards";

export function useRewardsIndicator(): boolean {
  return useClaimableRewards().distributions.length > 0;
}

export default useRewardsIndicator;
