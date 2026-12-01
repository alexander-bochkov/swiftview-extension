import { renderHook } from "@testing-library/react";
import {
	afterEach,
	beforeEach,
	describe,
	expect,
	it,
	type MockInstance,
	vi,
} from "vitest";
import { useScrollbarHider } from "./use-scrollbar-hider";

describe("useScrollbarHider", () => {
	let scrollTo: MockInstance<typeof window.scrollTo>;

	const rootStyle = document.documentElement.style;

	const getStyle = (property: string) => ({
		priority: rootStyle.getPropertyPriority(property),
		value: rootStyle.getPropertyValue(property),
	});

	const setScrollPosition = (x: number, y: number) => {
		Object.defineProperty(window, "scrollX", { configurable: true, value: x });
		Object.defineProperty(window, "scrollY", { configurable: true, value: y });
	};

	beforeEach(() => {
		setScrollPosition(0, 0);
		scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
	});

	afterEach(() => {
		rootStyle.cssText = "";
		vi.restoreAllMocks();
	});

	// Unmounted after each test by Testing Library, which restores the page.
	const renderHider = () =>
		renderHook(() => useScrollbarHider()).result.current;

	describe("hide", () => {
		it("hides the scrollbars of the page", () => {
			const { hide } = renderHider();

			hide();

			expect(getStyle("scrollbar-width")).toEqual({
				priority: "important",
				value: "none",
			});
		});

		it("leaves the overflow of the page alone", () => {
			const { hide } = renderHider();

			hide();

			expect(getStyle("overflow").value).toBe("");
		});

		it("does nothing when already hidden", () => {
			rootStyle.setProperty("scrollbar-width", "thin");
			const { hide, restore } = renderHider();

			hide();
			hide();
			restore();

			// A second hide would have saved its own style as the page's.
			expect(getStyle("scrollbar-width").value).toBe("thin");
		});
	});

	describe("restore", () => {
		it("removes the styles", () => {
			const { hide, restore } = renderHider();

			hide();
			restore();

			expect(rootStyle.cssText).toBe("");
		});

		it("restores the inline styles of the page", () => {
			rootStyle.setProperty("scrollbar-width", "thin", "important");
			const { hide, restore } = renderHider();

			hide();
			restore();

			expect(getStyle("scrollbar-width")).toEqual({
				priority: "important",
				value: "thin",
			});
		});

		it("restores the scroll position", () => {
			setScrollPosition(10, 500);
			const { hide, restore } = renderHider();
			hide();

			// The browser scrolled the page back while the scrollbars were hidden.
			setScrollPosition(10, 485);
			restore();

			expect(scrollTo).toHaveBeenCalledExactlyOnceWith({
				behavior: "instant",
				left: 10,
				top: 500,
			});
		});

		it("does not scroll when the position has not changed", () => {
			setScrollPosition(10, 500);
			const { hide, restore } = renderHider();

			hide();
			restore();

			expect(scrollTo).not.toHaveBeenCalled();
		});

		it("does nothing when not hidden", () => {
			rootStyle.setProperty("scrollbar-width", "thin");
			setScrollPosition(10, 500);
			const { restore } = renderHider();

			restore();

			expect(getStyle("scrollbar-width").value).toBe("thin");
			expect(scrollTo).not.toHaveBeenCalled();
		});

		it("allows hiding again", () => {
			const { hide, restore } = renderHider();

			hide();
			restore();
			hide();

			expect(getStyle("scrollbar-width")).toEqual({
				priority: "important",
				value: "none",
			});
		});

		it("restores the scrollbars on unmount", () => {
			const { result, unmount } = renderHook(() => useScrollbarHider());
			result.current.hide();

			unmount();

			expect(rootStyle.cssText).toBe("");
		});
	});

	it("keeps the functions across renders", () => {
		const { rerender, result } = renderHook(() => useScrollbarHider());
		const { hide, restore } = result.current;

		rerender();

		expect(result.current.hide).toBe(hide);
		expect(result.current.restore).toBe(restore);
	});
});
