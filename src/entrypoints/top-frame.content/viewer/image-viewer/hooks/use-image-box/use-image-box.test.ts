import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ImageViewerStore } from "../use-image-viewer-store";
import { useImageBox } from "./use-image-box";

describe("useImageBox", () => {
	const dispatch = vi.fn();

	const renderBox = (state: Partial<ImageViewerStore["state"]> = {}) => {
		const store: ImageViewerStore = {
			dispatch,
			state: {
				blockingTransition: null,
				containerSize: { height: 100, width: 500 },
				flip: { x: 1, y: 1 },
				naturalSize: { height: 200, width: 400 },
				offset: { x: 0, y: 0 },
				rotation: 0,
				scale: 1,
				...state,
			},
		};

		const containerRef = { current: document.createElement("div") };

		return {
			result: renderHook(() => useImageBox({ containerRef, store })).result,
		};
	};

	it("sizes the layout box to the natural size", () => {
		const { result } = renderBox();

		expect(result.current.style).toMatchObject({ height: 200, width: 400 });
	});

	it("centers the image from the top left corner of the container", () => {
		// The image of 400x200 in the container of 500x100.
		const { result } = renderBox();

		expect(result.current.style?.transform).toBe(
			"translate(50px, -50px) scale(1, 1) rotate(0deg)",
		);
	});

	it("applies the offset, the scale, the flips and the rotation", () => {
		const { result } = renderBox({
			flip: { x: -1, y: 1 },
			offset: { x: 10, y: -20 },
			rotation: 90,
			scale: 0.5,
		});

		// Turned and scaled to 100x200, offset by 10, -20: the top left corner is
		// at 210, -70, which the layout box at 400x200 reaches by 60, -70.
		expect(result.current.style?.transform).toBe(
			"translate(60px, -70px) scale(-0.5, 0.5) rotate(90deg)",
		);
	});

	it("passes the scale without the flip to the CSS, for the shadow", () => {
		// The shadow is divided by the scale, so a flipped one must stay positive.
		const { result } = renderBox({ flip: { x: -1, y: -1 }, scale: 0.5 });

		expect(result.current.style).toMatchObject({ "--scale": 0.5 });
	});

	it("passes the fit scale to the CSS, for the checkerboard", () => {
		// The image of 400x200 fits the container of 500x100 at 50%.
		const { result } = renderBox({ scale: 2 });

		expect(result.current.style).toMatchObject({ "--fit-scale": 0.5 });
	});

	it("hides the image until the container size is known", () => {
		const { result } = renderBox({ containerSize: null });

		expect(result.current.style?.display).toBe("none");
	});

	it("shows the image once the container size is known", () => {
		const { result } = renderBox();

		expect(result.current.style?.display).toBeUndefined();
	});

	it("returns the ref of the box and the handlers of the drag and the zoom", () => {
		const { result } = renderBox();

		expect(result.current).toMatchObject({
			onClick: expect.any(Function),
			onClickCapture: expect.any(Function),
			onLostPointerCapture: expect.any(Function),
			onPointerDown: expect.any(Function),
			onPointerMove: expect.any(Function),
			onPointerUp: expect.any(Function),
			ref: expect.any(Object),
		});
	});
});
