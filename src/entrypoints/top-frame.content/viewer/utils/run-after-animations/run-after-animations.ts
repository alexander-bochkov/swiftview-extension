// Runs the callback once the animations of the element end. Only the animations
// running at the call are awaited.
export const runAfterAnimations = (
	element: Element,
	callback: () => void,
	filter: (animation: Animation) => boolean = () => true,
): (() => void) => {
	const animationsFinished = element
		.getAnimations()
		.filter(filter)
		.map(({ finished }) => finished);

	const controller = new AbortController();

	Promise.allSettled(animationsFinished).then(() => {
		if (!controller.signal.aborted) callback();
	});

	return () => controller.abort();
};
