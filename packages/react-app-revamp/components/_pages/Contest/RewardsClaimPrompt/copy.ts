import { Distribution } from "@components/_pages/Contest/Rewards/types";

const WINNING_RANK = 1;

export const CLAIM_PROMPT_COPY = {
  toClaim: "to claim",
  claim: "claim",
  claimMyRewards: "claim my rewards",
  claiming: "claiming...",
  later: "later",
};

interface WinCopy {
  bar: string;
  sheetTitle: string;
  sheetBody: string | null;
}

export const winCopy = (isCreator: boolean, distributions: Distribution[]): WinCopy => {
  if (isCreator) {
    return {
      bar: "your rewards are ready",
      sheetTitle: "you won",
      sheetBody: null,
    };
  }

  if (distributions.length === 1 && distributions[0].rank === WINNING_RANK) {
    return {
      bar: "you backed the winner",
      sheetTitle: "you won",
      sheetBody: "you backed the winning entry.",
    };
  }

  return {
    bar: "you backed a winning entry",
    sheetTitle: "you won",
    sheetBody: "you backed a winning entry.",
  };
};
