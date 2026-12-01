import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useViewportSize } from "./use-viewport-size";

const setWindowSize = (width: number, height: number) => {
	vi.stubGlobal("innerWidth", width);
	vi.stubGlobal("innerHeight", height);
};

const resizeWindow = (width: number, height: number) =>
	act(() => {
		setWindowSize(width, height);
		window.dispatchEvent(new Event("resize"));
	});

describe("useViewportSize", () => {
	it("returns the size of the window", () => {
		setWindowSize(1280, 720);

		const { result } = renderHook(() => useViewportSize());

		expect(result.current).toEqual({ height: 720, width: 1280 });
	});

	it("follows the window when it's resized", () => {
		setWindowSize(1280, 720);
		const { result } = renderHook(() => useViewportSize());

		resizeWindow(800, 600);

		expect(result.current).toEqual({ height: 600, width: 800 });
	});

	it("stops listening on unmount", () => {
		const addEventListener = vi.spyOn(window, "addEventListener");
		const { unmount } = renderHook(() => useViewportSize());

		const options = addEventListener.mock.calls.find(
			([type]) => type === "resize",
		)?.[2] as AddEventListenerOptions | undefined;

		unmount();

		expect(options?.signal?.aborted).toBe(true);
	});
});
