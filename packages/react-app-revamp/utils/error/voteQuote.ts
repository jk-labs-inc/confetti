import { isInsufficientAllowanceRevert, revertMentions } from "./tokenReverts";

const INCORRECT_COST_SENT_MARKERS = ["0x72c3eaa7", "incorrectcostsent"];

export class VoteQuoteOutdatedError extends Error {
  constructor() {
    super("the price per vote changed since these votes were quoted");
    this.name = "VoteQuoteOutdatedError";
  }
}

export const isOutdatedVoteQuoteError = (error: unknown): boolean =>
  error instanceof VoteQuoteOutdatedError ||
  revertMentions(error, INCORRECT_COST_SENT_MARKERS) ||
  isInsufficientAllowanceRevert(error);
