"use client";

import { motion } from "motion/react";
import { FC, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useShallow } from "zustand/shallow";
import OverlayScene from "../components/OverlayScene";
import { VOTE_FLOW_TRACKING_ID } from "../constants";
import { isInlineOverlayInFlow, isInlineOverlayShowing, txOverlay, useTransactionOverlayStore } from "../store";
import { TransactionOverlayFlow, TransactionOverlayPlacement, TransactionOverlayTextSize } from "../types";
import { useOverlayLifecycle } from "../useOverlayLifecycle";

const IN_FLOW_RESIZE_TIMING: KeyframeAnimationOptions = { duration: 400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };

interface InlineTransactionOverlayProps {
  className?: string;
  inFlowClassName?: string;
  textSize?: TransactionOverlayTextSize;
}

const InlineTransactionOverlay: FC<InlineTransactionOverlayProps> = ({
  className = "",
  inFlowClassName = "",
  textSize = TransactionOverlayTextSize.REGULAR,
}) => {
  const { isOpen, placement, flow, phase, errorMessage, priceChange, steps, successMeta, voteShare, isInFlow } =
    useTransactionOverlayStore(
      useShallow(state => ({
        isOpen: state.isOpen,
        placement: state.placement,
        flow: state.flow,
        phase: state.phase,
        errorMessage: state.errorMessage,
        priceChange: state.priceChange,
        steps: state.steps,
        successMeta: state.successMeta,
        voteShare: state.voteShare,
        isInFlow: isInlineOverlayInFlow(state),
      })),
    );
  const isVisible = isOpen && placement === TransactionOverlayPlacement.INLINE;
  const [isExiting, setIsExiting] = useState(false);
  const wasVisibleRef = useRef(false);
  const coverHeightRef = useRef<number | null>(null);
  const scope = useRef<HTMLDivElement>(null);

  useOverlayLifecycle({ isVisible, phase, flow });

  useEffect(() => {
    if (wasVisibleRef.current && !isVisible) setIsExiting(true);
    wasVisibleRef.current = isVisible;
  }, [isVisible]);

  useEffect(
    () => () => {
      if (isInlineOverlayShowing(useTransactionOverlayStore.getState())) {
        txOverlay.dismiss();
      }
    },
    [],
  );

  useLayoutEffect(() => {
    if (!isInFlow && scope.current) coverHeightRef.current = scope.current.offsetHeight;
  });

  useLayoutEffect(() => {
    const el = scope.current;
    const from = coverHeightRef.current;
    if (!isInFlow || !el || from === null) return;

    const to = el.offsetHeight;
    if (from === to) return;

    const resize = el.animate([{ height: `${from}px` }, { height: `${to}px` }], IN_FLOW_RESIZE_TIMING);

    return () => resize.cancel();
  }, [isInFlow]);

  if (!isVisible && !isExiting) return null;

  return (
    <motion.div
      ref={scope}
      id={flow === TransactionOverlayFlow.VOTE ? VOTE_FLOW_TRACKING_ID : undefined}
      className={`flex flex-col overflow-hidden bg-true-black ${className} ${
        isInFlow ? `relative ${inFlowClassName}` : "absolute inset-0 z-20"
      }`}
      initial={{ opacity: 0 }}
      animate={{ opacity: isVisible ? 1 : 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      onAnimationComplete={() => {
        if (!isVisible) setIsExiting(false);
      }}
      aria-live="polite"
    >
      <OverlayScene
        flow={flow}
        phase={phase}
        errorMessage={errorMessage}
        priceChange={priceChange}
        steps={steps}
        successMeta={successMeta}
        voteShare={voteShare}
        placement={TransactionOverlayPlacement.INLINE}
        textSize={textSize}
        contentClassName="px-6 py-8"
      />
    </motion.div>
  );
};

export default InlineTransactionOverlay;
