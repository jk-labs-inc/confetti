import {
  TransactionOverlayFlow,
  TransactionOverlayPendingPhase,
  TransactionOverlayPhase,
  TransactionOverlayPlacement,
} from "./types";

export interface TransactionOverlayPhaseCopy {
  title: string;
  sub: string;
}

const KEEP_OPEN_SUB: Record<TransactionOverlayPlacement, string> = {
  [TransactionOverlayPlacement.FULLSCREEN]: "please don't close this screen",
  [TransactionOverlayPlacement.INLINE]: "please don't close your browser",
};

interface PhaseCopyEntry {
  title: string;
  sub: string | Record<TransactionOverlayPlacement, string>;
}

const PHASE_COPY: Record<TransactionOverlayFlow, Record<TransactionOverlayPendingPhase, PhaseCopyEntry>> = {
  [TransactionOverlayFlow.ENTRY]: {
    [TransactionOverlayPhase.SIGNING]: {
      title: "check your wallet",
      sub: "sign the transaction to submit your entry",
    },
    [TransactionOverlayPhase.MINING]: {
      title: "deploying your entry",
      sub: KEEP_OPEN_SUB,
    },
    [TransactionOverlayPhase.INDEXING]: {
      title: "saving your entry",
      sub: KEEP_OPEN_SUB,
    },
  },
  [TransactionOverlayFlow.VOTE]: {
    [TransactionOverlayPhase.SIGNING]: {
      title: "check your wallet",
      sub: "sign the transaction to buy your votes",
    },
    [TransactionOverlayPhase.MINING]: {
      title: "deploying your votes",
      sub: KEEP_OPEN_SUB,
    },
    [TransactionOverlayPhase.INDEXING]: {
      title: "saving your votes",
      sub: KEEP_OPEN_SUB,
    },
  },
  [TransactionOverlayFlow.REWARDS]: {
    [TransactionOverlayPhase.SIGNING]: {
      title: "funding rewards",
      sub: "check wallet to sign all transactions",
    },
    [TransactionOverlayPhase.MINING]: {
      title: "funding rewards",
      sub: KEEP_OPEN_SUB,
    },
    [TransactionOverlayPhase.INDEXING]: {
      title: "funding rewards",
      sub: KEEP_OPEN_SUB,
    },
  },
};

const MULTI_TRANSACTION_SIGNING_SUB: Partial<Record<TransactionOverlayFlow, string>> = {
  [TransactionOverlayFlow.VOTE]: "approve the cost, then confirm your votes",
};

const SUCCESS_COPY: Record<TransactionOverlayFlow, string> = {
  [TransactionOverlayFlow.ENTRY]: "you're in",
  [TransactionOverlayFlow.VOTE]: "votes are in",
  [TransactionOverlayFlow.REWARDS]: "rewards funded",
};

export const getPendingPhaseCopy = (
  flow: TransactionOverlayFlow,
  phase: TransactionOverlayPendingPhase,
  placement: TransactionOverlayPlacement,
  stepCount: number,
): TransactionOverlayPhaseCopy => {
  const { title, sub } = PHASE_COPY[flow][phase];
  const multiTransactionSub =
    phase === TransactionOverlayPhase.SIGNING && stepCount > 0 ? MULTI_TRANSACTION_SIGNING_SUB[flow] : undefined;

  return { title, sub: multiTransactionSub ?? (typeof sub === "string" ? sub : sub[placement]) };
};

export const getVoteApprovalSteps = (voteCurrencySymbol: string): string[] => [
  `approve ${voteCurrencySymbol}`,
  "buy votes",
];

export const VOTE_STEP_AFTER_APPROVAL = 1;

export const VOTE_SHARE_COPY = {
  heading: "votes added!",
  hook: "now. want to win?",
  lead: "get others to vote so that...",
  reasons: [
    { emoji: "🏅", text: "you're more likely to win." },
    { emoji: "💸", text: "you can win more in rewards." },
  ],
  closer: "the more people vote, the more you can earn.",
  cta: "share on X",
};

export const PRICE_CHANGE_COPY = {
  title: "let's try that again",
  sub: "the price went up a moment before your vote landed, so it didn't go through. you weren't charged for any votes.",
  priceLabel: "price per vote",
  retry: "try again",
  cancel: "cancel",
};

export const getSuccessCopy = (flow: TransactionOverlayFlow): string => SUCCESS_COPY[flow];
