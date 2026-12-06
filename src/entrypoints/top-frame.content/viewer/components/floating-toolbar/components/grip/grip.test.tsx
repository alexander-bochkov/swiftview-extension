import { fireEvent, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TooltipContext } from "../../tooltip-context";
import { Grip } from "./grip";

describe("Grip", () => {
	const hide = vi.fn();
	const show = vi.fn();

	beforeEach(() => {
		// jsdom doesn't implement pointer capture.
		Element.prototype.setPointerCapture = vi.fn();
	});

	const renderGrip = () => {
		const { container } = render(
			<TooltipContext value={{ hide, show }}>
				<Grip barRef={{ current: document.createElement("div") }} />
			</TooltipContext>,
		);

		const grip = container.firstElementChild;
		if (!grip) throw new Error("The grip is not rendered");

		return grip;
	};

	// Not focusable, and the toolbar is labeled already.
	it("is hidden from assistive technologies", () => {
		const grip = renderGrip();

		expect(grip.getAttribute("aria-hidden")).toBe("true");
		expect(grip.hasAttribute("tabindex")).toBe(false);
	});

	it("hides the tooltip when a drag starts", () => {
		const grip = renderGrip();

		fireEvent.pointerDown(grip, { button: 0 });

		expect(hide).toHaveBeenCalledOnce();
	});

	it("keeps the tooltip on a right press", () => {
		const grip = renderGrip();

		fireEvent.pointerDown(grip, { button: 2 });

		expect(hide).not.toHaveBeenCalled();
	});
});
