import ButtonV3, { ButtonSize } from "@components/UI/ButtonV3";
import { formatVoteCount } from "@helpers/formatNumber";
import { motion } from "motion/react";
import { FC } from "react";
import { FULLSCREEN_SCROLL_PADDING_CLASS, OVERLAY_TYPE_SCALE, PRICE_CHANGE_MASCOT_IMAGE } from "../../constants";
import { PRICE_CHANGE_COPY } from "../../copy";
import { txOverlay } from "../../store";
import { TransactionOverlayPlacement, TransactionOverlayPriceChange, TransactionOverlayTextSize } from "../../types";

interface PriceChangeViewProps {
  priceChange: TransactionOverlayPriceChange;
  placement: TransactionOverlayPlacement;
  textSize: TransactionOverlayTextSize;
}

const PriceChangeView: FC<PriceChangeViewProps> = ({ priceChange, placement, textSize }) => {
  const typeScale = OVERLAY_TYPE_SCALE[textSize];
  const isFullscreen = placement === TransactionOverlayPlacement.FULLSCREEN;
  const mascotSize = isFullscreen ? 140 : 104;
  const votesShown = formatVoteCount(priceChange.votes);

  const content = (
    <div className="flex w-full max-w-[340px] flex-col items-center gap-6 text-center">
      <motion.img
        src={PRICE_CHANGE_MASCOT_IMAGE}
        width={mascotSize}
        height={mascotSize}
        alt=""
        draggable={false}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1, rotate: [0, -3, 0, 3, 0] }}
        transition={{
          scale: { duration: 0.3, ease: "easeOut" },
          opacity: { duration: 0.3, ease: "easeOut" },
          rotate: { duration: 2.4, repeat: Infinity, ease: "easeInOut" },
        }}
      />
      <div className="flex flex-col gap-3">
        <p className={`font-sabo-filled ${typeScale.title} text-neutral-11`}>{PRICE_CHANGE_COPY.title}</p>
        <p className={`${typeScale.sub} text-neutral-14`}>{PRICE_CHANGE_COPY.sub}</p>
      </div>
      <div className="flex w-full flex-col items-center gap-3">
        <ButtonV3
          colorClass="bg-gradient-purple rounded-[40px] font-bold text-true-black"
          size={ButtonSize.FULL}
          onClick={() => txOverlay.acceptPriceRetry()}
        >
          {PRICE_CHANGE_COPY.retry} · {votesShown}
        </ButtonV3>
        <button
          type="button"
          className="cursor-pointer text-[14px] text-neutral-14 underline underline-offset-4"
          onClick={() => txOverlay.dismiss()}
        >
          {PRICE_CHANGE_COPY.cancel}
        </button>
      </div>
    </div>
  );

  if (!isFullscreen) return content;

  return (
    <div className={`absolute inset-0 overflow-y-auto ${FULLSCREEN_SCROLL_PADDING_CLASS}`}>
      <div className="flex min-h-full flex-col items-center justify-center">{content}</div>
    </div>
  );
};

export default PriceChangeView;
