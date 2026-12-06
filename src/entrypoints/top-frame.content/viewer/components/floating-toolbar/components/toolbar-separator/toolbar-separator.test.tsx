import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ToolbarSeparator } from "./toolbar-separator";

describe("ToolbarSeparator", () => {
	it("is a vertical separator", () => {
		render(<ToolbarSeparator />);

		expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe(
			"vertical",
		);
	});
});
