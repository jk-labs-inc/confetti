import type { VoteQuote } from "../types";

const STALE_QUOTE_PARAM = "stale-vote-price";
const STALE_PRICE_NUMERATOR = 9n;
const STALE_PRICE_DENOMINATOR = 10n;

export function withDevStaleQuote(quote: VoteQuote): VoteQuote {
  if (process.env.NEXT_PUBLIC_APP_ENVIRONMENT !== "development") return quote;
  if (!new URLSearchParams(window.location.search).has(STALE_QUOTE_PARAM)) return quote;

  const pricePerVoteRaw = (quote.pricePerVoteRaw * STALE_PRICE_NUMERATOR) / STALE_PRICE_DENOMINATOR;

  return pricePerVoteRaw > 0n ? { ...quote, pricePerVoteRaw } : quote;
}
