import ListProposals from "@components/_pages/ListProposals";
import { ENTRY_CARD_FIT_HEIGHT_VAR } from "@components/_pages/ProposalContent/components/ProposalLayout/entryCardFrame";
import { ContestStatus, useContestStatusStore } from "@hooks/useContestStatus/store";
import { CSSProperties, FC, ReactNode, useState } from "react";
import { useEntriesReady } from "../../hooks/useEntriesReady";
import { EntriesScrollRootContext, InEntriesColumnContext } from "./context";
import { useEntryCardFitHeight } from "./useEntryCardFitHeight";

const WINNER_OVERHANG_ROOM_CLASS_NAME = "-mt-3 pt-3 -mx-4 px-4";
const WINNER_BADGE_ROOM_CLASS_NAME = "pt-3";
const BOTTOM_FADE_PX = 48;
const BOTTOM_FADE = `linear-gradient(to bottom, #000 calc(100% - ${BOTTOM_FADE_PX}px), transparent)`;
const BOTTOM_FADE_STYLE: CSSProperties = { maskImage: BOTTOM_FADE, WebkitMaskImage: BOTTOM_FADE };

interface ContestEntriesColumnProps {
  scrollMode: "viewport" | "page";
  header?: ReactNode;
}

const ContestEntriesColumn: FC<ContestEntriesColumnProps> = ({ scrollMode, header }) => {
  const [scrollRoot, setScrollRoot] = useState<HTMLDivElement | null>(null);
  const [headerElement, setHeaderElement] = useState<HTMLDivElement | null>(null);
  const [entriesElement, setEntriesElement] = useState<HTMLDivElement | null>(null);
  const isReady = useEntriesReady();
  const isVotingClosed = useContestStatusStore(state => state.contestStatus) === ContestStatus.VotingClosed;
  const cardFitHeight = useEntryCardFitHeight(
    { scrollRoot, header: headerElement, entries: entriesElement },
    BOTTOM_FADE_PX,
  );
  const entries = isReady ? (
    <InEntriesColumnContext.Provider value>
      <div ref={setEntriesElement} className={isVotingClosed ? WINNER_BADGE_ROOM_CLASS_NAME : undefined}>
        <ListProposals />
      </div>
    </InEntriesColumnContext.Provider>
  ) : null;

  if (scrollMode === "page") {
    return <div className="min-w-0">{entries}</div>;
  }

  const scrollRootStyle =
    cardFitHeight === undefined
      ? BOTTOM_FADE_STYLE
      : ({ ...BOTTOM_FADE_STYLE, [ENTRY_CARD_FIT_HEIGHT_VAR]: `${cardFitHeight}px` } as CSSProperties);

  return (
    <EntriesScrollRootContext.Provider value={scrollRoot}>
      <div
        ref={setScrollRoot}
        className={`flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden no-scrollbar pb-12 ${
          isVotingClosed ? WINNER_OVERHANG_ROOM_CLASS_NAME : ""
        }`}
        style={scrollRootStyle}
      >
        {header && (
          <div ref={setHeaderElement} className="mb-2 wide:mb-2.5 empty:hidden">
            {header}
          </div>
        )}
        {entries}
      </div>
    </EntriesScrollRootContext.Provider>
  );
};

export default ContestEntriesColumn;
