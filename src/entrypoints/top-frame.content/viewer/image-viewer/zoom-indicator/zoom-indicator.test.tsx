import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ZoomIndicator } from "./zoom-indicator";

vi.mock("./zoom-indicator.module.css", () => ({
	default: { indicator: "indicator", visible: "visible" },
}));

describe("ZoomIndicator", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	const isVisible = (text: string): boolean =>
		screen.getByText(text).classList.contains("visible");

	const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

	it("shows the zoom when the viewer opens", () => {
		render(<ZoomIndicator scale={0.5} />);

		expect(isVisible("50%")).toBe(true);
	});

	it("hides after 1.2 seconds", () => {
		render(<ZoomIndicator scale={0.5} />);

		wait(1199);
		expect(isVisible("50%")).toBe(true);

		wait(1);
		expect(isVisible("50%")).toBe(false);
	});

	it("shows again when the zoom changes", () => {
		const { rerender } = render(<ZoomIndicator scale={0.5} />);
		wait(1200);

		rerender(<ZoomIndicator scale={1} />);
		expect(isVisible("100%")).toBe(true);

		wait(1200);
		expect(isVisible("100%")).toBe(false);
	});

	it("counts the time from the last change of the zoom", () => {
		const { rerender } = render(<ZoomIndicator scale={0.5} />);
		wait(1000);

		rerender(<ZoomIndicator scale={1} />);
		wait(1199);
		expect(isVisible("100%")).toBe(true);

		wait(1);
		expect(isVisible("100%")).toBe(false);
	});

	it("stays hidden while the zoom doesn't change", () => {
		const { rerender } = render(<ZoomIndicator scale={0.5} />);
		wait(1200);

		rerender(<ZoomIndicator scale={0.5} />);

		expect(isVisible("50%")).toBe(false);
	});

	// The zoom button of the toolbar tells the zoom already.
	it("is hidden from assistive technologies", () => {
		render(<ZoomIndicator scale={0.5} />);

		expect(screen.getByText("50%").getAttribute("aria-hidden")).toBe("true");
	});
});
