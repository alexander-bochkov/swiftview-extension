import { type RefObject, useLayoutEffect } from "react";
import type { Nullable, Point } from "@/shared/types";
import { clampToWindow } from "../../clamp-to-window";

type UsePlacementOptions = {
	barRef: RefObject<Nullable<HTMLElement>>;
	// Where the toolbar was opened.
	point: Nullable<Point>;
};

// Like a context menu: the top left corner at the point, or to the left of or
// above it when the bar doesn't fit.
const getStart = (point: number, size: number, windowSize: number): number => {
	const start = clampToWindow(point, size, windowSize);

	// Pulled back from the point, so it doesn't fit after it.
	return start < point ? clampToWindow(point - size, size, windowSize) : start;
};

export const usePlacement = ({ barRef, point }: UsePlacementOptions): void => {
	useLayoutEffect(() => {
		const bar = barRef.current;
		if (!bar || !point) return;

		const { offsetHeight, offsetWidth } = bar;

		bar.style.left = `${getStart(point.x, offsetWidth, window.innerWidth)}px`;
		bar.style.top = `${getStart(point.y, offsetHeight, window.innerHeight)}px`;
	}, [barRef, point]);
};
