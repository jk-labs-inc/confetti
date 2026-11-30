import { SuccessToastConfig } from "@components/UI/Toast/types";
import type { VoteCurrency } from "lib/voteCurrency";

export enum TransactionOverlayFlow {
  ENTRY = "entry",
  VOTE = "vote",
  REWARDS = "rewards",
}

export enum TransactionOverlayPlacement {
  FULLSCREEN = "fullscreen",
  INLINE = "inline",
}

export enum TransactionOverlayTextSize {
  REGULAR = "regular",
  SMALL = "small",
}

export enum TransactionOverlayPhase {
  SIGNING = "signing",
  MINING = "mining",
  INDEXING = "indexing",
  SUCCESS = "success",
  ERROR = "error",
}

export type TransactionOverlayPendingPhase =
  | TransactionOverlayPhase.SIGNING
  | TransactionOverlayPhase.MINING
  | TransactionOverlayPhase.INDEXING;

export type TransactionOverlayStepStatus = "pending" | "active" | "completed";

export interface TransactionOverlayStep {
  label: string;
  status: TransactionOverlayStepStatus;
}

export type TransactionOverlaySuccessMeta = Pick<SuccessToastConfig, "id" | "dataAttributes">;

export interface TransactionOverlayPriceChange {
  voteCurrency: VoteCurrency;
  spend: string;
  previousVotes: number;
  votes: number;
  previousPricePerVote: string;
  pricePerVote: string;
}

export interface TransactionOverlayVoteShare {
  entryTitle?: string;
  contestName?: string;
  contestAddress?: string;
  chainName?: string;
}
