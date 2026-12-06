import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Tooltip } from "./tooltip";

type Rect = { height: number; left: number; top: number; width: number };

// The window is 1000x600, and the tooltip 80x24.
describe("Tooltip", () => {
	beforeEach(() => {
		vi.stubGlobal("innerHeight", 600);
		vi.stubGlobal("innerWidth", 1000);
		// jsdom doesn't lay out, so every element gets the size of the tooltip.
		vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(24);
		vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80);
	});

	const createElement = ({ height, left, top, width }: Rect) => {
		const el = document.createElement("div");
		el.getBoundingClientRect = () =>
			DOMRect.fromRect({ height, width, x: left, y: top });

		return el;
	};

	const renderTooltip = (bar: Rect, anchor: Rect) => {
		render(
			<Tooltip
				anchor={createElement(anchor)}
				barRef={{ current: createElement(bar) }}
				text="Clockwise"
			/>,
		);

		const { style } = screen.getByText("Clockwise");
		return { left: style.left, top: style.top };
	};

	const BAR: Rect = { height: 46, left: 100, top: 50, width: 300 };

	it("shows below the bar, centered on its button", () => {
		const anchor: Rect = { height: 36, left: 150, top: 55, width: 36 };

		// 150 + 36 / 2 - 80 / 2, and 50 + 46 + 6.
		expect(renderTooltip(BAR, anchor)).toEqual({ left: "128px", top: "102px" });
	});

	it("shows above the bar when there is no room below", () => {
		const bar: Rect = { height: 46, left: 100, top: 540, width: 300 };
		const anchor: Rect = { height: 36, left: 150, top: 545, width: 36 };

		// 540 - 6 - 24.
		expect(renderTooltip(bar, anchor).top).toBe("510px");
	});

	it.each([
		["left", 0, "4px"],
		["right", 990, "916px"],
	])("keeps 4px from the %s edge of the window", (_, left, expected) => {
		const anchor: Rect = { height: 36, left, top: 55, width: 10 };

		expect(renderTooltip(BAR, anchor).left).toBe(expected);
	});

	// The buttons are labeled already.
	it("is hidden from assistive technologies", () => {
		renderTooltip(BAR, BAR);

		expect(screen.queryByRole("tooltip")).toBeNull();
		expect(screen.getByText("Clockwise").getAttribute("aria-hidden")).toBe(
			"true",
		);
	});
});
