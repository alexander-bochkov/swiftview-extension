import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Nullable, Point, Size } from "@/shared/types";
import { usePlacement } from "./use-placement";

// The window is 1000x600.
const BAR: Size = { height: 46, width: 300 };

describe("usePlacement", () => {
	beforeEach(() => {
		vi.stubGlobal("innerHeight", 600);
		vi.stubGlobal("innerWidth", 1000);
	});

	// jsdom doesn't lay out, so the bar comes with its size.
	const createBar = ({ height, width }: Size = BAR) => {
		const bar = document.createElement("div");
		Object.defineProperties(bar, {
			offsetHeight: { value: height },
			offsetWidth: { value: width },
		});

		return bar;
	};

	const place = (point: Nullable<Point>, bar = createBar()) => {
		renderHook(() => usePlacement({ barRef: { current: bar }, point }));

		return { left: bar.style.left, top: bar.style.top };
	};

	it("puts the top left corner at the point", () => {
		expect(place({ x: 100, y: 50 })).toEqual({ left: "100px", top: "50px" });
	});

	it("opens to the left of the point when the bar doesn't fit on the right", () => {
		expect(place({ x: 900, y: 50 }).left).toBe("600px");
	});

	it("opens above the point when the bar doesn't fit below", () => {
		expect(place({ x: 100, y: 580 }).top).toBe("534px");
	});

	it("keeps the bar 8px from the edges near the start of the window", () => {
		expect(place({ x: 2, y: 3 })).toEqual({ left: "8px", top: "8px" });
	});

	it("keeps the bar 8px from the edges when it fits neither way", () => {
		const bar = createBar({ height: 46, width: 700 });

		expect(place({ x: 500, y: 50 }, bar).left).toBe("8px");
	});

	it("leaves a closed bar alone", () => {
		expect(place(null)).toEqual({ left: "", top: "" });
	});
});
