import usePriceCurveMultiple from "@hooks/usePriceCurveMultiple";
import { PriceCurveType } from "@hooks/useDeployContest/types";
import { calculateDynamicLogPercentage, calculateStaticStepPercentage } from "lib/priceCurve";
import { useMemo } from "react";
import { Abi, formatEther } from "viem";

const SECONDS_PER_MINUTE = 60;

interface CurrentPricePercentageIncreaseParams {
  address: string;
  abi: Abi;
  chainId: number;
  costToVote: bigint;
  totalVotingMinutes: number;
  updateIntervalSeconds: number;
  priceCurveType?: PriceCurveType;
  votingTimeLeft?: number;
  enabled?: boolean;
}

interface CurrentPricePercentageIncreaseResponse {
  currentPricePercentageData: { percentageIncrease: number; isBelowThreshold: boolean } | null;
  isLoading: boolean;
  isError: boolean;
}

const useCurrentPricePercentageIncrease = ({
  address,
  abi,
  chainId,
  enabled = true,
  costToVote,
  totalVotingMinutes,
  updateIntervalSeconds,
  priceCurveType = PriceCurveType.Exponential,
  votingTimeLeft = 0,
}: CurrentPricePercentageIncreaseParams): CurrentPricePercentageIncreaseResponse => {
  const {
    priceCurveMultiple,
    isLoading: isMultipleLoading,
    isError: isMultipleError,
  } = usePriceCurveMultiple({
    address,
    abi,
    chainId,
    enabled,
  });

  const totalVotingSeconds = totalVotingMinutes * SECONDS_PER_MINUTE;
  const totalSteps = updateIntervalSeconds > 0 ? totalVotingSeconds / updateIntervalSeconds : 0;
  const elapsedSteps =
    updateIntervalSeconds > 0
      ? Math.max(0, Math.floor((totalVotingSeconds - votingTimeLeft) / updateIntervalSeconds))
      : 0;

  const currentPricePercentageData = useMemo(() => {
    if (!costToVote || !priceCurveMultiple || isMultipleLoading || totalSteps <= 0) {
      return null;
    }

    try {
      const multiple = Number(priceCurveMultiple);
      const costToVoteNumber = Number(formatEther(costToVote));

      if (priceCurveType === PriceCurveType.Logarithmic) {
        return calculateDynamicLogPercentage(Number(costToVote), multiple, totalSteps, elapsedSteps);
      }

      const { percentageIncrease, isBelowThreshold } = calculateStaticStepPercentage(
        costToVoteNumber,
        multiple,
        totalSteps,
      );

      return { percentageIncrease, isBelowThreshold };
    } catch (error) {
      console.error("error", error);
      return null;
    }
  }, [costToVote, priceCurveMultiple, isMultipleLoading, totalSteps, priceCurveType, elapsedSteps]);

  const isLoading = isMultipleLoading;
  const isError = isMultipleError;

  return {
    currentPricePercentageData,
    isLoading,
    isError,
  };
};

export default useCurrentPricePercentageIncrease;
