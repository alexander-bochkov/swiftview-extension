import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { TooltipContext } from "../../tooltip-context";
import { ToolbarButton } from "./toolbar-button";

describe("ToolbarButton", () => {
	const hide = vi.fn();
	const show = vi.fn();

	const renderInToolbar = (button: ReactNode) =>
		render(<TooltipContext value={{ hide, show }}>{button}</TooltipContext>);

	const getButton = () => screen.getByRole("button");

	it("is named by its label", () => {
		renderInToolbar(<ToolbarButton label="Clockwise">icon</ToolbarButton>);

		expect(screen.getByRole("button", { name: "Clockwise" })).toBeDefined();
		expect(getButton().textContent).toBe("icon");
	});

	// Not a submit button, should it end up in a form.
	it("is a plain button", () => {
		renderInToolbar(<ToolbarButton label="Clockwise" />);

		expect(getButton().getAttribute("type")).toBe("button");
	});

	it("has no native tooltip", () => {
		renderInToolbar(<ToolbarButton label="Clockwise" />);

		expect(getButton().hasAttribute("title")).toBe(false);
	});

	it("keeps its own class name", () => {
		renderInToolbar(<ToolbarButton className="custom" label="Clockwise" />);

		expect(getButton().classList).toContain("custom");
	});

	it("calls its click handler", async () => {
		const user = userEvent.setup();
		const onClick = vi.fn();
		renderInToolbar(<ToolbarButton label="Clockwise" onClick={onClick} />);

		await user.click(getButton());

		expect(onClick).toHaveBeenCalledOnce();
	});

	describe("tooltip", () => {
		it("shows the label on hover", () => {
			renderInToolbar(<ToolbarButton label="Clockwise" />);

			fireEvent.pointerEnter(getButton());

			expect(show).toHaveBeenCalledExactlyOnceWith(getButton(), "Clockwise");
		});

		it("shows its own tooltip instead of the label", () => {
			renderInToolbar(
				<ToolbarButton label="Zoom 50%. Fit or 100%" tooltip="Fit or 100%" />,
			);

			fireEvent.pointerEnter(getButton());

			expect(show).toHaveBeenCalledExactlyOnceWith(getButton(), "Fit or 100%");
		});

		it("hides when the pointer leaves", () => {
			renderInToolbar(<ToolbarButton label="Clockwise" />);

			fireEvent.pointerEnter(getButton());
			fireEvent.pointerLeave(getButton());

			expect(hide).toHaveBeenCalledOnce();
		});
	});
});
