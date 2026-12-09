"use client";

import RewardsTabClaim from "@components/_pages/Contest/components/Tabs/components/RewardsTabLabel/components/RewardsTabClaim";
import WinSheet from "@components/_pages/Contest/RewardsClaimPrompt/components/WinSheet";
import { winCopy } from "@components/_pages/Contest/RewardsClaimPrompt/copy";
import Tabs from "@components/UI/Tabs";
import { notFound } from "next/navigation";
import { useEffect, useState } from "react";

if (typeof window !== "undefined" && !(window as any).__errs) {
  (window as any).__errs = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    (window as any).__errs.push(
      args
        .map(arg => {
          if (arg instanceof Error) return `${arg.name}: ${arg.message}`;
          try {
            return typeof arg === "string" ? arg : JSON.stringify(arg, Object.getOwnPropertyNames(arg ?? {})).slice(0, 600);
          } catch {
            return String(arg);
          }
        })
        .join(" "),
    );
    original(...args);
  };
}

const TABS = ["Contest", "Rules", "my rewards"];

const ClaimPromptLabPage = () => {
  const [params, setParams] = useState<URLSearchParams | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isClaimable, setIsClaimable] = useState(true);

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    setParams(search);
    setIsSheetOpen(search.has("sheet"));
  }, []);

  if (process.env.NODE_ENV !== "development") notFound();
  if (!params) return null;

  const amountLabel = params.get("amount") ?? "$1.57";
  const copy = winCopy(false, [{ rank: 1, rewards: [] }]);

  return (
    <div className="min-h-screen bg-true-black p-10 text-neutral-11">
      <div id="tabs-lab" className="pt-6">
        <Tabs
          tabs={TABS}
          activeTab={params.get("tab") ?? "Contest"}
          labels={{
            "my rewards": isClaimable ? (
              <>
                <span className="md:hidden">my rewards</span>
                <span className="absolute -top-1 -right-3 block w-2 h-2 rounded-full bg-negative-9 md:hidden" />
                <RewardsTabClaim amountLabel={amountLabel} />
              </>
            ) : (
              "my rewards"
            ),
          }}
        />
      </div>
      <button id="toggle-claimable" className="mt-10" onClick={() => setIsClaimable(value => !value)}>
        toggle claimable
      </button>
      <WinSheet
        isOpen={isSheetOpen}
        amountLabel={amountLabel}
        title={copy.sheetTitle}
        body={copy.sheetBody}
        onClaim={() => setIsSheetOpen(false)}
        onClose={() => setIsSheetOpen(false)}
      />
    </div>
  );
};

export default ClaimPromptLabPage;
