import { FC } from "react";
import {
  TransactionOverlayFlow,
  TransactionOverlayPhase,
  TransactionOverlayPlacement,
  TransactionOverlayPriceChange,
  TransactionOverlayStep,
  TransactionOverlaySuccessMeta,
  TransactionOverlayTextSize,
  TransactionOverlayVoteShare,
} from "../../types";
import AmbientParticles from "../AmbientParticles";
import ErrorView from "../ErrorView";
import PendingView from "../PendingView";
import PriceChangeView from "../PriceChangeView";
import SuccessView from "../SuccessView";
import VoteShareView from "../VoteShareView";

interface OverlaySceneProps {
  flow: TransactionOverlayFlow;
  phase: TransactionOverlayPhase;
  errorMessage: string;
  priceChange: TransactionOverlayPriceChange | null;
  steps: TransactionOverlayStep[];
  successMeta: TransactionOverlaySuccessMeta | null;
  voteShare: TransactionOverlayVoteShare | null;
  placement: TransactionOverlayPlacement;
  textSize?: TransactionOverlayTextSize;
  contentClassName?: string;
}

const OverlayScene: FC<OverlaySceneProps> = ({
  flow,
  phase,
  errorMessage,
  priceChange,
  steps,
  successMeta,
  voteShare,
  placement,
  textSize = TransactionOverlayTextSize.REGULAR,
  contentClassName = "",
}) => (
  <>
    <div
      className="absolute inset-0 bg-[radial-gradient(55%_40%_at_50%_42%,#16101b_0%,#000000_100%)]"
      aria-hidden="true"
    />
    {phase !== TransactionOverlayPhase.ERROR && <AmbientParticles />}
    <div className={`relative flex flex-1 flex-col items-center justify-center ${contentClassName}`}>
      {phase === TransactionOverlayPhase.ERROR && priceChange ? (
        <PriceChangeView priceChange={priceChange} placement={placement} textSize={textSize} />
      ) : phase === TransactionOverlayPhase.ERROR ? (
        <ErrorView errorMessage={errorMessage} textSize={textSize} />
      ) : phase === TransactionOverlayPhase.SUCCESS && flow === TransactionOverlayFlow.VOTE ? (
        <VoteShareView meta={successMeta} share={voteShare} placement={placement} textSize={textSize} />
      ) : phase === TransactionOverlayPhase.SUCCESS ? (
        <SuccessView flow={flow} meta={successMeta} placement={placement} />
      ) : (
        <PendingView flow={flow} phase={phase} steps={steps} placement={placement} textSize={textSize} />
      )}
    </div>
  </>
);

export default OverlayScene;
