import { type RefObject, useLayoutEffect } from "react";
import type { Nullable } from "@/shared/types";
import { runAfterAnimations } from "../../../../utils";
import type { ImageViewerStore } from "../../use-image-viewer-store";

type UseBlockingTransitionOptions = {
	boxRef: RefObject<Nullable<HTMLElement>>;
	store: ImageViewerStore;
};

// Only the transform moves the box of the image. Another animation, such as
// an infinite one, may never finish and would keep the blocked tools waiting
// forever.
const isTransformTransition = (animation: Animation): boolean =>
	"transitionProperty" in animation &&
	animation.transitionProperty === "transform";

export const useBlockingTransition = ({
	boxRef,
	store,
}: UseBlockingTransitionOptions): void => {
	// A layout effect aborts the old wait during the commit. A later cleanup
	// could run after the browser cancels the old transition, which would look
	// like its end.
	useLayoutEffect(() => {
		const box = boxRef.current;
		const { dispatch, state } = store;

		if (!box || !state.blockingTransition) return;

		// The new transform is committed, so its transitions can be awaited. An
		// image that doesn't move on screen gets none and advances at once.
		return runAfterAnimations(
			box,
			() => dispatch({ type: "ADVANCE_BLOCKING_TRANSITION" }),
			isTransformTransition,
		);
		// Depends on the whole store: a resize during a phase replaces its
		// transition, so it's awaited again.
	}, [boxRef, store]);
};
