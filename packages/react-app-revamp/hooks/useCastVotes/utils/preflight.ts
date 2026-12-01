import { Config, getTransactionReceipt, readContract } from "@wagmi/core";
import { toPriceUnits, VoteCurrency } from "lib/voteCurrency";
import { votesFromSpend } from "lib/voteProjections";
import { VoteQuoteOutdatedError } from "utils/error/voteQuote";
import { Abi, formatEther, Hash } from "viem";
import type { VoteQuote } from "../types";

interface QuotedContest {
  address: `0x${string}`;
  abi: Abi;
  chainId: number;
}

interface Requote {
  config: Config;
  contest: QuotedContest;
  voteCurrency: VoteCurrency;
  quote: VoteQuote;
  spend: string;
  sentHash: Hash | null;
}

const readPricePerVote = async (
  config: Config,
  contest: QuotedContest,
  voteCurrency: VoteCurrency,
): Promise<bigint> => {
  const currentPricePerVote: unknown = await readContract(config, { ...contest, functionName: "currentPricePerVote" });

  if (typeof currentPricePerVote !== "bigint") throw new Error("unexpected currentPricePerVote result");

  return toPriceUnits(voteCurrency, currentPricePerVote);
};

const didTransactionRevert = async (config: Config, chainId: number, hash: Hash): Promise<boolean> =>
  (await getTransactionReceipt(config, { chainId, hash })).status === "reverted";

export async function assertVoteQuoteStillHolds(
  config: Config,
  contest: QuotedContest,
  voteCurrency: VoteCurrency,
  quotedPricePerVote: bigint,
): Promise<void> {
  if ((await readPricePerVote(config, contest, voteCurrency)) !== quotedPricePerVote) {
    throw new VoteQuoteOutdatedError();
  }
}

export async function requoteAfterPriceIncrease({
  config,
  contest,
  voteCurrency,
  quote,
  spend,
  sentHash,
}: Requote): Promise<VoteQuote | null> {
  if (sentHash && !(await didTransactionRevert(config, contest.chainId, sentHash))) return null;

  const pricePerVoteRaw = await readPricePerVote(config, contest, voteCurrency);

  if (pricePerVoteRaw <= quote.pricePerVoteRaw) return null;

  const votes = votesFromSpend(spend, formatEther(pricePerVoteRaw));

  return votes > 0 ? { votes, pricePerVoteRaw } : null;
}
