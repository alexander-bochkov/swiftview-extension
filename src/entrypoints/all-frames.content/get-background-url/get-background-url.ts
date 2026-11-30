import type { MediaElement, Nullable } from "@/shared/types";

export const getBackgroundUrl = (
	el: MediaElement,
	srcUrl: string,
): Nullable<string> =>
	// A video without a poster gives an empty string.
	el instanceof HTMLImageElement ? srcUrl : el.poster || null;
