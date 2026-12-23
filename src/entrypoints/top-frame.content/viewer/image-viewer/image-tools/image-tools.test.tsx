import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ImageTools } from "./image-tools";

describe("ImageTools", () => {
	const onFlip = vi.fn();
	const onRotate = vi.fn();
	const onToggleZoom = vi.fn();

	const renderTools = (scale = 1) =>
		render(
			<ImageTools
				onFlip={onFlip}
				onRotate={onRotate}
				onToggleZoom={onToggleZoom}
				scale={scale}
			/>,
		);

	const clickButton = async (name: string) => {
		const user = userEvent.setup();
		renderTools();

		await user.click(screen.getByRole("button", { name }));
	};

	it("shows the tools in order", () => {
		renderTools();

		expect(
			screen
				.getAllByRole("button")
				.map((button) => button.getAttribute("aria-label")),
		).toEqual([
			"Counterclockwise",
			"Clockwise",
			"Flip horizontally",
			"Flip vertically",
			"Zoom 100%. Fit or 100%",
		]);
	});

	it.each([
		["Clockwise", "right"],
		["Counterclockwise", "left"],
	])("rotates on the %s button", async (name, direction) => {
		await clickButton(name);

		expect(onRotate).toHaveBeenCalledExactlyOnceWith(direction);
	});

	it.each([
		["Flip horizontally", "horizontal"],
		["Flip vertically", "vertical"],
	])("flips on the %s button", async (name, direction) => {
		await clickButton(name);

		expect(onFlip).toHaveBeenCalledExactlyOnceWith(direction);
	});

	describe("zoom", () => {
		it("shows the zoom", () => {
			renderTools(0.333);

			expect(screen.getByText("33%")).toBeDefined();
		});

		it("toggles the zoom on the zoom button", async () => {
			await clickButton("Zoom 100%. Fit or 100%");

			expect(onToggleZoom).toHaveBeenCalledOnce();
		});
	});
});
