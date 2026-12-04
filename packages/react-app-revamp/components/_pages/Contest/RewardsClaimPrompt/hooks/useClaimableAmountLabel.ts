import { Distribution } from "@components/_pages/Contest/Rewards/types";
import usePotDisplayCurrency from "@hooks/useCurrency/usePotDisplayCurrency";
import { useRewardsUsd } from "@hooks/useCurrency/useTotalRewardsUsd";
import { toClaimableTokenItems, toTokenAmountLabel } from "lib/rewards/claimable";
import { useMemo } from "react";

export const useClaimableAmountLabel = (distributions: Distribution[], chainName: string): string | null => {
  const items = useMemo(() => toClaimableTokenItems(distributions), [distributions]);
  const displayCurrency = usePotDisplayCurrency(chainName, items);
  const { totalUsd, isRatesLoading } = useRewardsUsd({ items, chainName });

  if (displayCurrency === "usd") {
    if (isRatesLoading) return null;
    if (totalUsd !== null) return `$${totalUsd}`;
  }

  return toTokenAmountLabel(items);
};
