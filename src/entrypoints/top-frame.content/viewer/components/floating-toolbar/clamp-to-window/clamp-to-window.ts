// From the edges of the window.
const MARGIN = 8;

// The start of the bar along one axis, kept inside the window. Prefers the
// start edge when the bar is larger than the window.
export const clampToWindow = (
	start: number,
	size: number,
	windowSize: number,
): number => Math.max(MARGIN, Math.min(windowSize - size - MARGIN, start));
