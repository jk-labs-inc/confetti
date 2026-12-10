import { FC } from "react";
import { WINNER_FRAME_PIECES } from "./confetti";

const WinnerFrameConfetti: FC = () => (
  <span className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
    {WINNER_FRAME_PIECES.map(piece => (
      <span
        key={piece.index}
        className={`absolute ${piece.colorClassName} ${piece.sparkles ? "motion-safe:animate-confetti-spark" : ""}`}
        style={{
          left: piece.left,
          top: piece.top,
          width: piece.size,
          height: piece.size,
          margin: -piece.size / 2,
          rotate: `${piece.rotateDeg}deg`,
          animationDelay: `${piece.delayS}s`,
          animationDuration: `${piece.durationS}s`,
        }}
      />
    ))}
  </span>
);

export default WinnerFrameConfetti;
