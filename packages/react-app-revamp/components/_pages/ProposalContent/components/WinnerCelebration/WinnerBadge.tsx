import { CSSProperties, FC } from "react";

interface WinnerBadgeProps {
  variant?: "floating" | "inline";
}

const BADGE_CLASS_NAME =
  "pointer-events-none flex w-fit shrink-0 items-center whitespace-nowrap rounded-full border border-neutral-17 bg-true-black font-sabo-filled leading-none text-positive-11";
const FLOATING_CLASS_NAME =
  "absolute top-0 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2 px-4 pt-[7px] pb-1.5 text-[18px]";
const INLINE_CLASS_NAME = "px-3 pt-[5px] pb-1 text-[13px]";
const LETTER_SHADOW_STYLE: CSSProperties = { textShadow: "-0.075em 0.075em 0 var(--color-secondary-11)" };

const WinnerBadge: FC<WinnerBadgeProps> = ({ variant = "floating" }) => (
  <span
    className={`${BADGE_CLASS_NAME} ${variant === "floating" ? FLOATING_CLASS_NAME : INLINE_CLASS_NAME}`}
    style={LETTER_SHADOW_STYLE}
  >
    winner
  </span>
);

export default WinnerBadge;
