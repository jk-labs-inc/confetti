import { useLayoutEffect, useState } from "react";

interface EntryCardFitHeightElements {
  scrollRoot: HTMLElement | null;
  header: HTMLElement | null;
  entries: HTMLElement | null;
}

const measureFitHeight = (scrollRoot: HTMLElement, entries: HTMLElement, reservedBottomPx: number): number => {
  const entriesTop =
    entries.getBoundingClientRect().top - scrollRoot.getBoundingClientRect().top + scrollRoot.scrollTop;
  const entriesPaddingTop = parseFloat(getComputedStyle(entries).paddingTop) || 0;

  return Math.max(0, Math.floor(scrollRoot.clientHeight - entriesTop - entriesPaddingTop - reservedBottomPx));
};

export const useEntryCardFitHeight = (
  { scrollRoot, header, entries }: EntryCardFitHeightElements,
  reservedBottomPx: number,
): number | undefined => {
  const [fitHeight, setFitHeight] = useState<number>();

  useLayoutEffect(() => {
    if (!scrollRoot || !entries) {
      setFitHeight(undefined);
      return;
    }

    const measure = () => setFitHeight(measureFitHeight(scrollRoot, entries, reservedBottomPx));
    measure();

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(scrollRoot);
    if (header) resizeObserver.observe(header);

    return () => resizeObserver.disconnect();
  }, [scrollRoot, header, entries, reservedBottomPx]);

  return fitHeight;
};
