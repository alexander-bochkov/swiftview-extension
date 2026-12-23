import { describe, expect, it } from "vitest";
import { formatZoom } from "./format-zoom";

describe("formatZoom", () => {
	it.each([
		["in whole percents", 0.333, "33%"],
		["above 100%", 4, "400%"],
		["as at least 1% for a very large image", 0.004, "1%"],
	])("formats the zoom %s", (_, scale, text) => {
		expect(formatZoom(scale)).toBe(text);
	});
});
