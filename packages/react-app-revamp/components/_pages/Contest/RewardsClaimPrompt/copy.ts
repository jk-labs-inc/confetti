import { Distribution } from "@components/_pages/Contest/Rewards/types";

const WINNING_RANK = 1;

export const CLAIM_PROMPT_COPY = {
  toClaim: "to claim",
  claim: "claim",
  claiming: "claiming...",
  later: "later",
};

interface WinCopy {
  bar: string;
  sheetTitle: string;
  sheetBody: string;
}

export const winCopy = (isCreator: boolean, distributions: Distribution[]): WinCopy => {
  if (isCreator) {
    return {
      bar: "your rewards are ready",
      sheetTitle: "rewards ready",
      sheetBody: "your rewards from this contest are ready to claim.",
    };
  }

  if (distributions.length === 1 && distributions[0].rank === WINNING_RANK) {
    return {
      bar: "you backed the winner",
      sheetTitle: "you won",
      sheetBody: "you backed the winning entry. your share of the pot is ready.",
    };
  }

  return {
    bar: "you backed a winning entry",
    sheetTitle: "you won",
    sheetBody: "you backed a winning entry. your share of the pot is ready.",
  };
};
