import { type RefObject, useEffect, useState } from "react";
import { KEY_CODE, POINTER_BUTTON } from "@/shared/constants";
import type { Nullable, Point } from "@/shared/types";

type UseToolbarTriggersOptions = {
	barRef: RefObject<Nullable<HTMLElement>>;
	containerRef: RefObject<Nullable<HTMLElement>>;
};

type UseToolbarTriggersReturn = {
	// Where the pointer opened the toolbar, null while it's closed.
	openPoint: Nullable<Point>;
};

// Ctrl+click is a right-click on a Mac.
const IS_MAC = navigator.platform.startsWith("Mac");

const isRightPress = (e: PointerEvent): boolean =>
	e.button === POINTER_BUTTON.SECONDARY ||
	(IS_MAC && e.button === POINTER_BUTTON.MAIN && e.ctrlKey);

const swallow = (e: Event): void => {
	e.preventDefault();
	e.stopPropagation();
};

// Captured on the container, so they come before the viewer's own handlers.
export const useToolbarTriggers = ({
	barRef,
	containerRef,
}: UseToolbarTriggersOptions): UseToolbarTriggersReturn => {
	const [openPoint, setOpenPoint] = useState<Nullable<Point>>(null);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		const root = container.getRootNode() as Document | ShadowRoot;
		const controller = new AbortController();
		const options = { capture: true, signal: controller.signal };

		let focusToReturn: Nullable<Element> = null;
		let isOpen = false;
		// A press outside the toolbar only closes it: its events don't reach the
		// viewer, so it doesn't close, zoom, drag or play the video.
		let isSwallowingPress = false;
		// The right press that closed the toolbar opens the browser's menu.
		let shouldShowBrowserMenu = false;

		const close = (): void => {
			isOpen = false;
			setOpenPoint(null);

			// The viewer's keys are handled on the focused element, and a focused
			// button of the toolbar is about to be removed.
			if (focusToReturn instanceof HTMLElement) {
				focusToReturn.focus({ preventScroll: true });
			}
		};

		const handleContextMenu = (e: MouseEvent): void => {
			if (shouldShowBrowserMenu) {
				shouldShowBrowserMenu = false;
				return;
			}

			// The video's own fullscreen keeps the browser's menu.
			if (document.fullscreenElement) return;

			e.preventDefault();
			isOpen = true;
			setOpenPoint({ x: e.clientX, y: e.clientY });
		};

		const handleKeyDown = (e: KeyboardEvent): void => {
			if (!isOpen || e.code !== KEY_CODE.ESCAPE) return;

			// Before the container, which would close the viewer.
			e.stopPropagation();
			close();
		};

		const handlePointerDown = (e: PointerEvent): void => {
			isSwallowingPress = false;
			shouldShowBrowserMenu = false;

			if (!isOpen) {
				// Before the press moves the focus, e.g. off the media when it
				// lands on the empty area.
				if (isRightPress(e)) focusToReturn = root.activeElement;
				return;
			}

			if (isRightPress(e)) {
				close();
				shouldShowBrowserMenu = true;
				return;
			}

			if (
				e.button !== POINTER_BUTTON.MAIN ||
				(e.target instanceof Node && barRef.current?.contains(e.target))
			) {
				return;
			}

			close();
			isSwallowingPress = true;
			// Not prevented, as that would also stop the `mousedown`, whose default
			// action moves the focus.
			e.stopPropagation();
		};

		container.addEventListener("contextmenu", handleContextMenu, options);
		container.addEventListener("keydown", handleKeyDown, options);
		container.addEventListener("pointerdown", handlePointerDown, options);

		container.addEventListener(
			"mousedown",
			(e) => {
				if (isSwallowingPress) swallow(e);
			},
			options,
		);

		container.addEventListener(
			"click",
			(e) => {
				if (!isSwallowingPress) return;

				isSwallowingPress = false;
				swallow(e);
			},
			options,
		);

		window.addEventListener(
			"resize",
			() => {
				if (isOpen) close();
			},
			{ signal: controller.signal },
		);

		return () => controller.abort();
	}, [barRef, containerRef]);

	return { openPoint };
};
