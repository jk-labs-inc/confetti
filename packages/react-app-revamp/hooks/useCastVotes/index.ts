import { toastError, toastSuccess } from "@components/UI/Toast";
import { resolveOverlayPlacement } from "@components/UI/TransactionOverlay/placement";
import { txOverlay } from "@components/UI/TransactionOverlay/store";
import {
  TransactionOverlayFlow,
  TransactionOverlayPhase,
  TransactionOverlayPlacement,
} from "@components/UI/TransactionOverlay/types";
import { useVotingStore } from "@components/Voting/store";
import DeployedContestContract from "@contracts/bytecodeAndAbi/Contest.sol/Contest.json";
import { getWagmiConfig } from "@getpara/evm-wallet-connectors";
import { useContestStore } from "@hooks/useContest/store";
import useContestConfigStore from "@hooks/useContestConfig/store";
import useCreatorSplitEnabled from "@hooks/useCreatorSplitEnabled";
import useVoteCurrencyUsdRate from "@hooks/useCurrency/useVoteCurrencyUsdRate";
import useCurrentPricePerVote from "@hooks/useCurrentPricePerVote";
import { Charge } from "@hooks/useDeployContest/types";
import { useEmailSend } from "@hooks/useEmailSend";
import useEmailSignup from "@hooks/useEmailSignup";
import useEntryTitleResolver from "@hooks/useEntryTitleResolver";
import usePhoneNumberSignup from "@hooks/usePhoneNumberSignup";
import { useError } from "@hooks/useError";
import { useFetchUserVotesOnProposal } from "@hooks/useFetchUserVotesOnProposal";
import useProposal from "@hooks/useProposal";
import { useProposalStore } from "@hooks/useProposal/store";
import { invalidateContestLeaderboard } from "@hooks/useContestLeaderboard";
import { reconcileContestVoteLedger } from "@hooks/useContestVoteLedger";
import { invalidateProposalVoters } from "@hooks/useProposalVoters/invalidate";
import useRewardsModule from "@hooks/useRewards";
import { useTotalRewards } from "@hooks/useTotalRewards";
import useTotalVotesCastOnContest from "@hooks/useTotalVotesCastOnContest";
import { useVoteBalance } from "@hooks/useVoteBalance";
import { useWallet } from "@hooks/useWallet";
import { useQueryClient } from "@tanstack/react-query";
import { getAccount, readContract, simulateContract, waitForTransactionReceipt, writeContract } from "@wagmi/core";
import { authorizeVoteCost } from "lib/voteCurrency";
import moment from "moment";
import { useEffect, useRef, useState } from "react";
import { checkAndMarkPriceChangeError, didUserReject } from "utils/error";
import { isOutdatedVoteQuoteError } from "utils/error/voteQuote";
import { Abi, formatEther, Hash, parseUnits, withTimeout } from "viem";
import { useShallow } from "zustand/shallow";
import { useCastVotesStore } from "./store";
import type { CastVotesOptions, CastVotesResult, VoteQuote } from "./types";
import { CombinedAnalyticsParams, performAnalytics } from "./utils/analytics";
import { assertVoteQuoteStillHolds, requoteAfterPriceIncrease } from "./utils/preflight";
import { showApprovalStep, showVoteStepAfterApproval, showVotesDeployingToast } from "./utils/approvalFeedback";
import { createVotingEmailSender } from "./utils/email";
import { calculateChargeAmount } from "./utils/helpers";
import { computeJkLabsRevenueUsd } from "./utils/jkLabsRevenue";
import { usePriceTracking } from "./utils/priceTracking";
import { withDevStaleQuote } from "./utils/staleQuote";

const REQUOTE_TIMEOUT_MS = 8_000;

interface VoteFeedback {
  isSilent: boolean;
  overlayPlacement: TransactionOverlayPlacement | null;
  onSent: CastVotesOptions["onSent"];
}

interface UseCastVotesProps {
  charge: Charge;
  votesClose: Date;
  inlineOverlay?: boolean;
}

export function useCastVotes({ charge, votesClose, inlineOverlay }: UseCastVotesProps) {
  const queryClient = useQueryClient();
  const { contestConfig } = useContestConfigStore(useShallow(state => state));
  const contestName = useContestStore(state => state.contestName);
  const { data: rewards, isLoading: isRewardsLoading } = useRewardsModule();
  const { updateProposal } = useProposal();
  const { listProposalsData } = useProposalStore(state => state);
  const { castPositiveAmountOfVotes, pickedProposal, setTransactionData, resetStore } = useCastVotesStore(
    state => state,
  );
  const resolveEntryTitle = useEntryTitleResolver();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");
  const { userAddress } = useWallet();
  const { error: errorMessage, handleError } = useError();
  const { refetch: refetchTotalVotesCastOnContest } = useTotalVotesCastOnContest(
    contestConfig.address,
    contestConfig.chainId,
  );
  const { refetch: refetchCurrentUserVotesOnProposal } = useFetchUserVotesOnProposal(
    contestConfig.address,
    pickedProposal ?? "",
  );
  const { refetch: refetchTotalRewards } = useTotalRewards({
    rewardsModuleAddress: rewards?.contractAddress as `0x${string}`,
    rewardsModuleAbi: rewards?.abi,
    chainId: contestConfig.chainId,
  });
  const { sendEmail } = useEmailSend();
  const sendVotingEmail = createVotingEmailSender(sendEmail);
  const formattedVotesClose = moment(votesClose).format("MMMM Do, h:mm a");
  const contestLink = `${window.location.origin}/contest/${contestConfig.chainName.toLowerCase()}/${
    contestConfig.address
  }`;
  const {
    currentPricePerVote,
    currentPricePerVoteRaw,
    isLoading: isPriceLoading,
  } = useCurrentPricePerVote({
    address: contestConfig.address,
    abi: contestConfig.abi,
    chainId: contestConfig.chainId,
    votingClose: votesClose,
  });
  const { startNewVotingSession, getPrices } = usePriceTracking(currentPricePerVote);
  const { refetchBalance } = useVoteBalance({
    chainId: contestConfig.chainId,
    costToVote: currentPricePerVote,
  });
  const { emailAddress, phoneNumber, resetVotingStore } = useVotingStore(
    useShallow(state => ({
      emailAddress: state.emailAddress,
      phoneNumber: state.phoneNumber,
      resetVotingStore: state.reset,
    })),
  );
  const { subscribeUser } = useEmailSignup();
  const { subscribePhoneNumber } = usePhoneNumberSignup();
  const { rate: voteCurrencyUsdRate, isLoading: isVoteCurrencyUsdRateLoading } = useVoteCurrencyUsdRate(
    contestConfig.voteCurrency,
  );
  const { creatorSplitEnabled, isLoading: isCreatorSplitLoading } = useCreatorSplitEnabled({
    address: contestConfig.address,
    abi: contestConfig.abi,
    chainId: contestConfig.chainId,
    version: contestConfig.version,
  });

  const contestContract = {
    address: contestConfig.address as `0x${string}`,
    abi: (contestConfig.abi ? contestConfig.abi : DeployedContestContract.abi) as Abi,
    chainId: contestConfig.chainId,
  };

  const hasPendingPriceRetryRef = useRef(false);

  useEffect(
    () => () => {
      if (hasPendingPriceRetryRef.current) txOverlay.withdrawPriceRetry();
    },
    [],
  );

  const isReady = !isPriceLoading && !isRewardsLoading && !isVoteCurrencyUsdRateLoading && !isCreatorSplitLoading;

  async function sendVotes(quote: VoteQuote, feedback: VoteFeedback): Promise<CastVotesResult> {
    const { votes: amountOfVotes, pricePerVoteRaw } = quote;
    const { isSilent, overlayPlacement, onSent } = feedback;
    const voteCurrency = contestConfig.voteCurrency;

    const castVoteArgs = [pickedProposal, parseUnits(amountOfVotes.toString(), 18)];

    const estimatedCost = calculateChargeAmount(amountOfVotes, pricePerVoteRaw);

    const payment = await authorizeVoteCost(getWagmiConfig(), {
      voteCurrency,
      contest: contestContract.address,
      chainId: contestContract.chainId,
      voter: getAccount(getWagmiConfig()).address ?? (userAddress as `0x${string}`),
      cost: estimatedCost,
      onApprovalNeeded: async () => {
        await assertVoteQuoteStillHolds(getWagmiConfig(), contestContract, voteCurrency, pricePerVoteRaw);
        if (!isSilent) showApprovalStep(overlayPlacement, voteCurrency.symbol);
      },
    });

    if (payment.wasApproved && !isSilent) showVoteStepAfterApproval(overlayPlacement);

    const { request } = await simulateContract(getWagmiConfig(), {
      ...contestContract,
      functionName: "castVote",
      args: castVoteArgs,
      //@ts-ignore
      value: payment.value,
    });

    const hash = await writeContract(getWagmiConfig(), request);
    onSent(hash);
    if (!isSilent) txOverlay.setPhase(TransactionOverlayPhase.MINING);
    const receipt = await waitForTransactionReceipt(getWagmiConfig(), {
      chainId: contestConfig.chainId,
      hash,
      confirmations: 2,
    });
    if (!isSilent) txOverlay.setPhase(TransactionOverlayPhase.INDEXING);

    const pickedProposalName = resolveEntryTitle(listProposalsData.find(proposal => proposal.id === pickedProposal));
    const analyticsParams: CombinedAnalyticsParams = {
      contestAddress: contestConfig.address,
      userAddress,
      chainName: contestConfig.chainName,
      pickedProposal,
      pickedProposalName,
      amountOfVotes,
      costToVote: estimatedCost,
      charge,
      address: contestConfig.address,
      rewardsModuleAddress: rewards?.contractAddress ?? "",
      operation: "deposit",
      token_address: voteCurrency.kind === "token" ? voteCurrency.address : null,
    };
    const voteCountPromise = readContract(getWagmiConfig(), {
      address: contestConfig.address as `0x${string}`,
      abi: DeployedContestContract.abi,
      functionName: "proposalVotes",
      args: [pickedProposal],
    }).catch((voteReadError: unknown) => {
      console.error("Error reading proposal votes after casting:", voteReadError);
      return null;
    });

    await performAnalytics(analyticsParams, refetchTotalRewards);

    setTransactionData({
      hash: receipt.transactionHash,
    });

    try {
      const voteCount = (await voteCountPromise) as bigint | null;

      if (voteCount !== null) {
        const votes = Number(formatEther(voteCount));
        const existingProposal = listProposalsData.find(proposal => proposal.id === pickedProposal);

        if (existingProposal) {
          updateProposal({
            ...existingProposal,
            netVotes: votes,
          });
        }
      }
    } catch (voteUpdateError) {
      console.error("Error updating proposal votes after casting:", voteUpdateError);
    }

    setIsLoading(false);
    setIsSuccess(true);

    const jkLabsRevenueUsd = computeJkLabsRevenueUsd({
      totalChargeWei: estimatedCost,
      chainId: contestConfig.chainId,
      voteCurrencyUsdRate,
      charge,
      isRewardsPoolSelfFunded: rewards?.isSelfFunded === true,
      isCreatorSplitEnabled: creatorSplitEnabled === 1,
    });

    const successMeta = {
      id: "vote_submitted",
      dataAttributes: {
        "data-vote_revenue_generated": jkLabsRevenueUsd.toFixed(6),
        "data-user_address": userAddress ?? "",
      },
    };

    if (overlayPlacement && txOverlay.isShowing(TransactionOverlayFlow.VOTE)) {
      txOverlay.success(successMeta, {
        entryTitle: pickedProposalName,
        contestName,
        contestAddress: contestConfig.address,
        chainName: contestConfig.chainName.toLowerCase(),
      });
    } else if (!isSilent) {
      toastSuccess({
        message: "your votes have been deployed successfully",
        ...successMeta,
      });
    }

    refetchTotalVotesCastOnContest();
    refetchCurrentUserVotesOnProposal();
    refetchBalance?.();

    // Refresh the entry's voters list so the user's own vote (and updated count) shows immediately.
    if (pickedProposal) {
      invalidateProposalVoters(queryClient, {
        contractAddress: contestConfig.address,
        chainId: contestConfig.chainId,
        proposalId: pickedProposal,
      });
    }
    invalidateContestLeaderboard(queryClient, {
      contestAddress: contestConfig.address,
      chainId: contestConfig.chainId,
    });
    void reconcileContestVoteLedger(queryClient, {
      address: contestConfig.address,
      chainName: contestConfig.chainName,
    });

    let phoneNumberSubscribed = true;

    if (phoneNumber) {
      phoneNumberSubscribed = await subscribePhoneNumber(phoneNumber, userAddress ?? null, !emailAddress);
    }

    if (emailAddress) {
      await subscribeUser(emailAddress, userAddress ?? null);
    }

    if (phoneNumber && emailAddress && !phoneNumberSubscribed) {
      toastError({
        message: "There was an error while subscribing your phone number. Please try again later.",
      });
    }

    resetVotingStore();

    await sendVotingEmail(userAddress ?? "", {
      contest_link: contestLink,
      contest_end_date: formattedVotesClose,
    });

    return { hash: receipt.transactionHash, amountOfVotes, successMeta };
  }

  async function castVotes(amountOfVotes: number, options?: CastVotesOptions): Promise<CastVotesResult> {
    const isSilent = options?.feedback === "silent";
    const overlayPlacement = isSilent ? null : resolveOverlayPlacement(inlineOverlay);
    const attempt: { sentHash: Hash | null } = { sentHash: null };
    const feedback: VoteFeedback = {
      isSilent,
      overlayPlacement,
      onSent: hash => {
        attempt.sentHash = hash;
        options?.onSent(hash);
      },
    };
    const voteCurrency = contestConfig.voteCurrency;
    const spend = useVotingStore.getState().inputValue;
    const offersPriceRetry = overlayPlacement !== null && options === undefined;
    const firstQuote: VoteQuote = {
      votes: amountOfVotes,
      pricePerVoteRaw: options?.pricePerVoteRaw ?? currentPricePerVoteRaw,
    };
    let quote = offersPriceRetry ? withDevStaleQuote(firstQuote) : firstQuote;

    if (overlayPlacement) {
      txOverlay.start(TransactionOverlayFlow.VOTE, { placement: overlayPlacement });
    } else if (!isSilent) {
      showVotesDeployingToast();
    }
    setIsLoading(true);
    setIsSuccess(false);
    setError("");
    setTransactionData(null);

    for (;;) {
      attempt.sentHash = null;
      startNewVotingSession();

      try {
        return await sendVotes(quote, feedback);
      } catch (e) {
        const { initialPrice, currentPrice } = getPrices();
        const processedError = checkAndMarkPriceChangeError(e, initialPrice, currentPrice);
        const { sentHash } = attempt;
        const canOfferPriceRetry =
          offersPriceRetry &&
          !didUserReject(e) &&
          (sentHash !== null || isOutdatedVoteQuoteError(e)) &&
          txOverlay.isShowing(TransactionOverlayFlow.VOTE);
        const requote = canOfferPriceRetry
          ? await withTimeout(
              () =>
                requoteAfterPriceIncrease({
                  config: getWagmiConfig(),
                  contest: contestContract,
                  voteCurrency,
                  quote,
                  spend,
                  sentHash,
                }),
              { timeout: REQUOTE_TIMEOUT_MS },
            ).catch(() => null)
          : null;

        if (requote && txOverlay.isShowing(TransactionOverlayFlow.VOTE)) {
          hasPendingPriceRetryRef.current = true;
          const isRetrying = await txOverlay.offerPriceRetry({
            voteCurrency,
            spend,
            previousVotes: quote.votes,
            votes: requote.votes,
            previousPricePerVote: formatEther(quote.pricePerVoteRaw),
            pricePerVote: formatEther(requote.pricePerVoteRaw),
          });
          hasPendingPriceRetryRef.current = false;

          if (isRetrying) {
            quote = requote;
            continue;
          }
        } else if (!isSilent) {
          handleError(processedError, "something went wrong while casting your votes", {
            overlayFlow: TransactionOverlayFlow.VOTE,
          });
        }

        setError(errorMessage);
        setIsLoading(false);
        throw processedError;
      }
    }
  }

  return {
    setTransactionData,
    castVotes,
    isReady,
    isLoading,
    isSuccess,
    error,
    castPositiveAmountOfVotes,
    resetStore,
  };
}

export default useCastVotes;
