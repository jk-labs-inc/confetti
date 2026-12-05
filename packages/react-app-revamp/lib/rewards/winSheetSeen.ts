import { loadFromLocalStorage, saveToLocalStorage } from "@helpers/localStorage";

const SEEN_KEY = "rewards.v1.win_sheet_seen";

export const toWinSheetId = (chainId: number, contestAddress: string, userAddress: string): string =>
  `${chainId}:${contestAddress}:${userAddress}`.toLowerCase();

export const readWinSheetSeen = (winSheetId: string): boolean => {
  try {
    return loadFromLocalStorage<Record<string, unknown>>(SEEN_KEY)[winSheetId] === true;
  } catch {
    return true;
  }
};

export const rememberWinSheetSeen = (winSheetId: string) => {
  try {
    saveToLocalStorage(SEEN_KEY, { ...loadFromLocalStorage(SEEN_KEY), [winSheetId]: true });
  } catch {
    return;
  }
};
