import { Distribution } from "@components/_pages/Contest/Rewards/types";
import { useClaimRewards } from "@hooks/useClaimRewards";
import { useIsMutating, useMutation } from "@tanstack/react-query";
import { Abi } from "viem";

interface UseClaimAllArgs {
  distributions: Distribution[];
  rewardsModuleAddress: `0x${string}` | undefined;
  rewardsModuleAbi: Abi | undefined;
  chainId: number;
  userAddress: `0x${string}` | undefined;
}

export const useClaimAll = ({
  distributions,
  rewardsModuleAddress,
  rewardsModuleAbi,
  chainId,
  userAddress,
}: UseClaimAllArgs) => {
  const mutationKey = ["claimAllRewards", rewardsModuleAddress, userAddress];
  const { claimRewards } = useClaimRewards({
    contractRewardsModuleAddress: rewardsModuleAddress as `0x${string}`,
    abiRewardsModule: rewardsModuleAbi as Abi,
    chainId,
    userAddress,
  });

  const { mutate } = useMutation({
    mutationKey,
    mutationFn: async (claimable: Distribution[]) => {
      for (const { rank, rewards } of claimable) {
        for (const reward of rewards) {
          const isClaimed = await claimRewards(rank, reward.value, reward.address, reward.decimals, userAddress);
          if (!isClaimed) return;
        }
      }
    },
  });
  const isClaiming = useIsMutating({ mutationKey }) > 0;

  const claimAll = () => {
    if (isClaiming || !rewardsModuleAddress || !rewardsModuleAbi || !userAddress) return;

    mutate(distributions);
  };

  return { claimAll, isClaiming };
};
