import { describe, expect, it } from "vitest";
import { clampToWindow } from "./clamp-to-window";

describe("clampToWindow", () => {
	it("keeps a start that leaves the bar inside the window", () => {
		expect(clampToWindow(100, 200, 1000)).toBe(100);
	});

	it("keeps the bar 8px from the start edge", () => {
		expect(clampToWindow(3, 200, 1000)).toBe(8);
	});

	it("keeps the bar 8px from the end edge", () => {
		expect(clampToWindow(900, 200, 1000)).toBe(792);
	});

	it("keeps the start edge when the bar is larger than the window", () => {
		expect(clampToWindow(100, 1000, 500)).toBe(8);
	});
});
