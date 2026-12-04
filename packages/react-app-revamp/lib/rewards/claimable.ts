import { Distribution } from "@components/_pages/Contest/Rewards/types";
import { formatTokenAmountSmart } from "@helpers/formatBalance";
import { formatUnits } from "viem";
import { RewardTokenItem } from "./types";
import { calculateTotalRewards } from "./utils";

const NATIVE_REWARD_ADDRESS = "native";

export const toClaimableTokenItems = (distributions: Distribution[]): RewardTokenItem[] =>
  calculateTotalRewards(distributions).map(({ address, value, symbol, decimals }) => ({
    value: formatUnits(value, decimals),
    symbol,
    ...(address === NATIVE_REWARD_ADDRESS ? {} : { tokenAddress: address }),
  }));

export const toTokenAmountLabel = (items: RewardTokenItem[]): string | null => {
  const [first, ...rest] = items;
  if (!first) return null;

  const amount = `${formatTokenAmountSmart(first.value)} ${first.symbol.toUpperCase()}`;
  return rest.length > 0 ? `${amount} + more` : amount;
};
