import type { XClaimPayout } from "lib/xClaim/types";

const FUNDS_CLAIMED_ID = "funds_claimed";
const MARKER_STYLE =
  "position:fixed;bottom:0;left:0;width:1px;height:1px;background:transparent;pointer-events:none;";

let marker: HTMLElement | null = null;

export const showFundsClaimedMarker = ({ usdAmount, network }: XClaimPayout) => {
  if (marker) return;
  marker = document.createElement("div");
  marker.id = FUNDS_CLAIMED_ID;
  marker.style.cssText = MARKER_STYLE;
  marker.setAttribute("data-amount_usd", usdAmount ?? "");
  marker.setAttribute("data-network", network ?? "");
  document.body.appendChild(marker);
};

export const hideFundsClaimedMarker = () => {
  marker?.remove();
  marker = null;
};
