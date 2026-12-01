import {
	afterEach,
	beforeEach,
	describe,
	expect,
	it,
	type MockInstance,
	vi,
} from "vitest";
import { ScrollbarHider } from "./scrollbar-hider";

describe("ScrollbarHider", () => {
	let hider: ScrollbarHider;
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

		hider = new ScrollbarHider();
	});

	afterEach(() => {
		hider.restore();
		rootStyle.cssText = "";
		vi.restoreAllMocks();
	});

	describe("hide", () => {
		it("hides the scrollbars of the page", () => {
			hider.hide();

			expect(getStyle("scrollbar-width")).toEqual({
				priority: "important",
				value: "none",
			});
		});

		it("leaves the overflow of the page alone", () => {
			hider.hide();

			expect(getStyle("overflow").value).toBe("");
		});

		it("does nothing when already hidden", () => {
			rootStyle.setProperty("scrollbar-width", "thin");

			hider.hide();
			hider.hide();
			hider.restore();

			// A second hide would have saved its own style as the page's.
			expect(getStyle("scrollbar-width").value).toBe("thin");
		});
	});

	describe("restore", () => {
		it("removes the styles", () => {
			hider.hide();
			hider.restore();

			expect(rootStyle.cssText).toBe("");
		});

		it("restores the inline styles of the page", () => {
			rootStyle.setProperty("scrollbar-width", "thin", "important");

			hider.hide();
			hider.restore();

			expect(getStyle("scrollbar-width")).toEqual({
				priority: "important",
				value: "thin",
			});
		});

		it("restores the scroll position", () => {
			setScrollPosition(10, 500);
			hider.hide();

			// The browser scrolled the page back while the scrollbars were hidden.
			setScrollPosition(10, 485);
			hider.restore();

			expect(scrollTo).toHaveBeenCalledExactlyOnceWith({
				behavior: "instant",
				left: 10,
				top: 500,
			});
		});

		it("does not scroll when the position has not changed", () => {
			setScrollPosition(10, 500);

			hider.hide();
			hider.restore();

			expect(scrollTo).not.toHaveBeenCalled();
		});

		it("does nothing when not hidden", () => {
			rootStyle.setProperty("scrollbar-width", "thin");
			setScrollPosition(10, 500);

			hider.restore();

			expect(getStyle("scrollbar-width").value).toBe("thin");
			expect(scrollTo).not.toHaveBeenCalled();
		});

		it("allows hiding again", () => {
			hider.hide();
			hider.restore();
			hider.hide();

			expect(getStyle("scrollbar-width")).toEqual({
				priority: "important",
				value: "none",
			});
		});
	});
});
