import Drawer from "@components/UI/Drawer";
import ScaleToFit from "@components/UI/ScaleToFit";
import { SUCCESS_MASCOT_IMAGE } from "@components/UI/TransactionOverlay/constants";
import { FC } from "react";
import { CLAIM_PROMPT_COPY } from "../../copy";

const MASCOT_SIZE_PX = 116;

interface WinSheetProps {
  isOpen: boolean;
  amountLabel: string;
  title: string;
  body: string | null;
  onClaim: () => void;
  onClose: () => void;
}

const WinSheet: FC<WinSheetProps> = ({ isOpen, amountLabel, title, body, onClaim, onClose }) => (
  <Drawer isOpen={isOpen} onClose={onClose} handleSize="compact" className="bg-neutral-1">
    <div className="flex flex-col items-center px-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-1 text-center">
      <img src={SUCCESS_MASCOT_IMAGE} width={MASCOT_SIZE_PX} height={MASCOT_SIZE_PX} alt="" draggable={false} />
      <p className="mt-2.5 font-sabo-filled text-[22px] leading-none text-neutral-11">{title}</p>
      <div className="mt-3 flex w-full justify-center">
        <ScaleToFit>
          <p className="whitespace-nowrap font-sabo-filled text-[46px] leading-none text-primary-10">{amountLabel}</p>
        </ScaleToFit>
      </div>
      {body && <p className="mt-3.5 max-w-[300px] text-[15px] leading-snug text-neutral-12">{body}</p>}
      <button
        type="button"
        onClick={onClaim}
        className="mt-5 h-14 w-full rounded-full bg-gradient-purple text-[24px] font-bold text-true-black"
      >
        {CLAIM_PROMPT_COPY.claimMyRewards}
      </button>
      <button
        type="button"
        onClick={onClose}
        className="mt-1 h-11 px-4 text-[15px] text-neutral-12 underline underline-offset-4"
      >
        {CLAIM_PROMPT_COPY.later}
      </button>
    </div>
  </Drawer>
);

export default WinSheet;
