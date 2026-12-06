import { type RefObject, useLayoutEffect } from "react";
import type { Nullable, Point } from "@/shared/types";

type UsePlacementOptions = {
	barRef: RefObject<Nullable<HTMLElement>>;
	// Where the toolbar was opened.
	point: Nullable<Point>;
};

// From the edges of the window.
const MARGIN = 8;

// Prefers the start edge when the bar is larger than the window.
const clamp = (value: number, size: number, windowSize: number): number =>
	Math.max(MARGIN, Math.min(windowSize - size - MARGIN, value));

// Like a context menu: the top left corner at the point, or to the left of or
// above it when the bar doesn't fit.
const getStart = (point: number, size: number, windowSize: number): number =>
	clamp(
		point + size <= windowSize - MARGIN ? point : point - size,
		size,
		windowSize,
	);

export const usePlacement = ({ barRef, point }: UsePlacementOptions): void => {
	useLayoutEffect(() => {
		const bar = barRef.current;
		if (!bar || !point) return;

		const { offsetHeight, offsetWidth } = bar;

		bar.style.left = `${getStart(point.x, offsetWidth, window.innerWidth)}px`;
		bar.style.top = `${getStart(point.y, offsetHeight, window.innerHeight)}px`;
	}, [barRef, point]);
};
