import { type RefObject, useLayoutEffect, useRef } from "react";
import type { Nullable } from "@/shared/types";
import styles from "./tooltip.module.css";

type TooltipProps = {
	anchor: HTMLElement;
	barRef: RefObject<Nullable<HTMLElement>>;
	text: string;
};

// From the bar.
const GAP = 6;
// From the edges of the window.
const MARGIN = 4;

// Below the bar, centered on the anchor, or above the bar when there is no
// room below.
export const Tooltip = ({ anchor, barRef, text }: TooltipProps) => {
	const ref = useRef<HTMLDivElement>(null);

	useLayoutEffect(() => {
		const el = ref.current;
		const bar = barRef.current;
		if (!el || !bar) return;

		const anchorRect = anchor.getBoundingClientRect();
		const barRect = bar.getBoundingClientRect();
		const { offsetHeight, offsetWidth } = el;

		const left = Math.max(
			MARGIN,
			Math.min(
				window.innerWidth - offsetWidth - MARGIN,
				anchorRect.left + anchorRect.width / 2 - offsetWidth / 2,
			),
		);
		const below = barRect.bottom + GAP;
		const top =
			below + offsetHeight <= window.innerHeight - MARGIN
				? below
				: barRect.top - GAP - offsetHeight;

		el.style.left = `${left}px`;
		el.style.top = `${top}px`;
	}, [anchor, barRef]);

	// The buttons are labeled already.
	return (
		<div aria-hidden="true" className={styles.tooltip} ref={ref}>
			{text}
		</div>
	);
};
