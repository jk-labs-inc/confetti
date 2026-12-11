const SECONDS_PER_MINUTE = 60;

type SecondsUnit = "seconds" | "sec" | "s";

const withSecondsUnit = (seconds: number, unit: SecondsUnit): string =>
  unit === "s" ? `${seconds}s` : `${seconds} ${unit}`;

export const hasUpcomingPriceUpdate = ({
  votingTimeLeft,
  updateIntervalSeconds,
}: {
  votingTimeLeft: number;
  updateIntervalSeconds: number;
}): boolean => updateIntervalSeconds > 0 && votingTimeLeft > updateIntervalSeconds;

export const formatTimeToPriceUpdate = (seconds: number, unit: SecondsUnit): string => {
  if (seconds < SECONDS_PER_MINUTE) return withSecondsUnit(seconds, unit);
  return `${Math.floor(seconds / SECONDS_PER_MINUTE)}m ${seconds % SECONDS_PER_MINUTE}s`;
};

export const formatPriceUpdateInterval = (seconds: number, unit: SecondsUnit): string => {
  const isWholeMinutes = seconds > SECONDS_PER_MINUTE && seconds % SECONDS_PER_MINUTE === 0;
  if (!isWholeMinutes) return withSecondsUnit(seconds, unit);
  const minutes = seconds / SECONDS_PER_MINUTE;
  return unit === "s" ? `${minutes}m` : `${minutes} minutes`;
};
