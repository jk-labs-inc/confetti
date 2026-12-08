import { FC } from "react";
import WinnerBadge from "./WinnerBadge";
import WinnerConfetti from "./WinnerConfetti";
import WinnerFrameConfetti from "./WinnerFrameConfetti";
import WinnerRing from "./WinnerRing";

const WinnerCelebration: FC = () => (
  <>
    <WinnerRing />
    <WinnerFrameConfetti />
    <WinnerBadge />
    <WinnerConfetti />
  </>
);

export default WinnerCelebration;
