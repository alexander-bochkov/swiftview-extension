import { type ComponentProps, type RefObject, useRef } from "react";
import { POINTER_BUTTON } from "@/shared/constants";
import type { Nullable, Point } from "@/shared/types";
import { clampToWindow } from "../../clamp-to-window";

type UseGripDragOptions = {
	barRef: RefObject<Nullable<HTMLElement>>;
	onDragStart: () => void;
};

type UseGripDragReturn = Pick<
	ComponentProps<"span">,
	"onLostPointerCapture" | "onMouseDown" | "onPointerDown" | "onPointerMove"
>;

// Moves the bar by its grip, inside the window.
export const useGripDrag = ({
	barRef,
	onDragStart,
}: UseGripDragOptions): UseGripDragReturn => {
	// From the pointer to the top left corner of the bar, while dragging.
	const offsetRef = useRef<Nullable<Point>>(null);

	return {
		// Ends the drag after a release or a cancel too.
		onLostPointerCapture: () => {
			offsetRef.current = null;
		},
		// Keeps the focus, e.g. on the media, which the press would move away.
		onMouseDown: (e) => e.preventDefault(),
		onPointerDown: (e) => {
			const bar = barRef.current;
			if (!bar || e.button !== POINTER_BUTTON.MAIN) return;

			// Keeps the moves coming when the pointer leaves the grip.
			e.currentTarget.setPointerCapture(e.pointerId);

			offsetRef.current = {
				x: e.clientX - bar.offsetLeft,
				y: e.clientY - bar.offsetTop,
			};
			onDragStart();
		},
		onPointerMove: (e) => {
			const bar = barRef.current;
			const offset = offsetRef.current;
			if (!bar || !offset) return;

			const left = clampToWindow(
				e.clientX - offset.x,
				bar.offsetWidth,
				window.innerWidth,
			);
			const top = clampToWindow(
				e.clientY - offset.y,
				bar.offsetHeight,
				window.innerHeight,
			);

			bar.style.left = `${left}px`;
			bar.style.top = `${top}px`;
		},
	};
};
