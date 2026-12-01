import type { TransactionOverlaySuccessMeta } from "@components/UI/TransactionOverlay/types";
import type { Hash } from "viem";

export interface CastVotesOptions {
  pricePerVoteRaw: bigint;
  feedback: "silent" | "standard";
  onSent: (hash: Hash) => void;
}

export interface VoteQuote {
  votes: number;
  pricePerVoteRaw: bigint;
}

export interface CastVotesResult {
  hash: Hash;
  amountOfVotes: number;
  successMeta: TransactionOverlaySuccessMeta;
}
