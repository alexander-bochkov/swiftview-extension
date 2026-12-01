import { describe, expect, it, vi } from "vitest";
import { runAfterAnimations } from "./run-after-animations";

// A transition whose end the test controls.
const createTransition = (transitionProperty = "opacity") => {
	const { promise, reject, resolve } = Promise.withResolvers<Animation>();

	return {
		cancel: () => reject(new DOMException("", "AbortError")),
		end: () => resolve({} as Animation),
		transition: { finished: promise, transitionProperty } as CSSTransition,
	};
};

// jsdom doesn't implement animations, so the element reports the given ones.
const createElement = (animations: Animation[] = []) => {
	const element = document.createElement("div");
	element.getAnimations = () => animations;

	return element;
};

// Lets the settled promises run their callbacks.
const flush = () => new Promise((resolve) => setTimeout(resolve));

describe("runAfterAnimations", () => {
	it("runs the callback at once without transitions", async () => {
		const callback = vi.fn();

		runAfterAnimations(createElement(), callback);
		await flush();

		expect(callback).toHaveBeenCalledOnce();
	});

	it("runs the callback once all transitions end", async () => {
		const fade = createTransition();
		const move = createTransition();
		const callback = vi.fn();

		runAfterAnimations(
			createElement([fade.transition, move.transition]),
			callback,
		);

		fade.end();
		await flush();

		expect(callback).not.toHaveBeenCalled();

		move.end();
		await flush();

		expect(callback).toHaveBeenCalledOnce();
	});

	it("runs the callback when a transition is cancelled", async () => {
		const fade = createTransition();
		const callback = vi.fn();

		runAfterAnimations(createElement([fade.transition]), callback);

		fade.cancel();
		await flush();

		expect(callback).toHaveBeenCalledOnce();
	});

	it("waits only for the transitions that pass the filter", async () => {
		const fade = createTransition("opacity");
		const move = createTransition("transform");
		const callback = vi.fn();

		runAfterAnimations(
			createElement([fade.transition, move.transition]),
			callback,
			(animation) =>
				(animation as CSSTransition).transitionProperty === "transform",
		);

		move.end();
		await flush();

		expect(callback).toHaveBeenCalledOnce();
	});

	it("doesn't run the callback once the wait is cancelled", async () => {
		const fade = createTransition();
		const callback = vi.fn();

		const cancel = runAfterAnimations(
			createElement([fade.transition]),
			callback,
		);

		cancel();
		fade.end();
		await flush();

		expect(callback).not.toHaveBeenCalled();
	});
});
