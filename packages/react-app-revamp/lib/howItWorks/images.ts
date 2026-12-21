import type { BubblesPose } from "lib/howItWorks/types";

export const BUBBLES_POSE_SRC: Record<BubblesPose, string> = {
  ballot: "/how-it-works/bubbles-ballot.webp",
  money: "/how-it-works/bubbles-money.webp",
  moneyPile: "/how-it-works/bubbles-money-group.webp",
  building: "/how-it-works/bubbles-under-construction.webp",
  shy: "/how-it-works/no-votes-bubbles.webp",
};

export const STORY_PHOTO_SRC = {
  leader: "/how-it-works/cool-cat.jpg",
  underdog: "/how-it-works/royal-floof.jpg",
} as const;

const PRELOADED_SRCS = [...Object.values(BUBBLES_POSE_SRC), ...Object.values(STORY_PHOTO_SRC)];

let retainedImages: HTMLImageElement[] = [];

export const preloadHowItWorksImages = () => {
  if (retainedImages.length > 0) return;
  retainedImages = PRELOADED_SRCS.map(src => {
    const image = new Image();
    image.src = src;
    return image;
  });
};
