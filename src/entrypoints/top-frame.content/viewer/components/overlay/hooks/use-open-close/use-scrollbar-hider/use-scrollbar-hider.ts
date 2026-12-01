import { useCallback, useEffect, useRef } from "react";
import type { Nullable } from "@/shared/types";

type UseScrollbarHiderReturn = {
	hide: () => void;
	restore: () => void;
};

// Not `overflow: hidden`, which misses pages that scroll an inner element.
const hideScrollbars = (): (() => void) => {
	const { style } = document.documentElement;

	const priority = style.getPropertyPriority("scrollbar-width");
	const value = style.getPropertyValue("scrollbar-width");

	const x = window.scrollX;
	const y = window.scrollY;

	style.setProperty("scrollbar-width", "none", "important");

	return () => {
		style.setProperty("scrollbar-width", value, priority);

		// Hidden scrollbars grow the viewport, so a page scrolled to the end is
		// pulled back. Its content may also reflow to a different height.
		if (window.scrollX !== x || window.scrollY !== y) {
			window.scrollTo({ behavior: "instant", left: x, top: y });
		}
	};
};

export const useScrollbarHider = (): UseScrollbarHiderReturn => {
	// Set while the scrollbars are hidden.
	const restoreRef = useRef<Nullable<() => void>>(null);

	const hide = useCallback(() => {
		restoreRef.current ??= hideScrollbars();
	}, []);

	const restore = useCallback(() => {
		restoreRef.current?.();
		restoreRef.current = null;
	}, []);

	// Restored on unmount, when the overlay is removed without closing.
	useEffect(() => restore, [restore]);

	return { hide, restore };
};
