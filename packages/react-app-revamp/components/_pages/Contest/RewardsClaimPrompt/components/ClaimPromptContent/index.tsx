import { Distribution } from "@components/_pages/Contest/Rewards/types";
import { isAnyDrawerOpen } from "@components/UI/Drawer";
import { isParaModalShown } from "@helpers/paraModal";
import { readWinSheetSeen, rememberWinSheetSeen, toWinSheetId } from "lib/rewards/winSheetSeen";
import { FC, useEffect, useState } from "react";
import { Abi } from "viem";
import { winCopy } from "../../copy";
import { useClaimAll } from "../../hooks/useClaimAll";
import { useClaimableAmountLabel } from "../../hooks/useClaimableAmountLabel";
import ClaimBar from "../ClaimBar";
import WinSheet from "../WinSheet";

const OVERLAY_RECHECK_MS = 500;

interface ClaimPromptContentProps {
  distributions: Distribution[];
  rewardsModuleAddress: `0x${string}` | undefined;
  rewardsModuleAbi: Abi | undefined;
  chainId: number;
  chainName: string;
  contestAddress: string;
  userAddress: `0x${string}` | undefined;
  isCreator: boolean;
}

const ClaimPromptContent: FC<ClaimPromptContentProps> = ({
  distributions,
  rewardsModuleAddress,
  rewardsModuleAbi,
  chainId,
  chainName,
  contestAddress,
  userAddress,
  isCreator,
}) => {
  const amountLabel = useClaimableAmountLabel(distributions, chainName);
  const { claimAll, isClaiming } = useClaimAll({
    distributions,
    rewardsModuleAddress,
    rewardsModuleAbi,
    chainId,
    userAddress,
  });
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const winSheetId = userAddress && amountLabel ? toWinSheetId(chainId, contestAddress, userAddress) : null;

  useEffect(() => {
    if (!winSheetId || readWinSheetSeen(winSheetId)) return;

    const openWhenClear = () => {
      if (isParaModalShown() || isAnyDrawerOpen()) return false;

      rememberWinSheetSeen(winSheetId);
      setIsSheetOpen(true);
      return true;
    };

    if (openWhenClear()) return;

    const recheck = setInterval(() => {
      if (openWhenClear()) clearInterval(recheck);
    }, OVERLAY_RECHECK_MS);
    return () => clearInterval(recheck);
  }, [winSheetId]);

  if (!amountLabel) return null;

  const copy = winCopy(isCreator, distributions);

  const handleClaim = () => {
    setIsSheetOpen(false);
    claimAll();
  };

  return (
    <>
      <ClaimBar amountLabel={amountLabel} reason={copy.bar} isClaiming={isClaiming} onClaim={handleClaim} />
      <WinSheet
        isOpen={isSheetOpen}
        amountLabel={amountLabel}
        title={copy.sheetTitle}
        body={copy.sheetBody}
        onClaim={handleClaim}
        onClose={() => setIsSheetOpen(false)}
      />
    </>
  );
};

export default ClaimPromptContent;
