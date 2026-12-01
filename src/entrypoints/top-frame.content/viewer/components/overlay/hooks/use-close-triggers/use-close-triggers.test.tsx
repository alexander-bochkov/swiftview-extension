import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { useCloseTriggers } from "./use-close-triggers";

// A dialog with some content.
const TestDialog = ({ requestClose }: { requestClose: () => void }) => (
	<dialog {...useCloseTriggers({ requestClose })}>
		<button type="button">content</button>
	</dialog>
);

describe("useCloseTriggers", () => {
	const requestClose = vi.fn();

	// The dialog isn't opened, so it's out of the accessibility tree.
	const getDialog = () => screen.getByRole("dialog", { hidden: true });

	const getContent = () =>
		screen.getByRole("button", { hidden: true, name: "content" });

	const renderDialog = () => render(<TestDialog requestClose={requestClose} />);

	it("closes on a click on the dialog itself", async () => {
		const user = userEvent.setup();
		renderDialog();

		await user.click(getDialog());

		expect(requestClose).toHaveBeenCalledOnce();
	});

	it("does not close on a click inside the content", async () => {
		const user = userEvent.setup();
		renderDialog();

		await user.click(getContent());

		expect(requestClose).not.toHaveBeenCalled();
	});

	it("does not close on a press from the content released on the dialog", async () => {
		const user = userEvent.setup();
		renderDialog();

		await user.pointer([
			{ keys: "[MouseLeft>]", target: getContent() },
			{ keys: "[/MouseLeft]", target: getDialog() },
		]);

		expect(requestClose).not.toHaveBeenCalled();
	});

	it("does not close on a press from the dialog released on the content", async () => {
		const user = userEvent.setup();
		renderDialog();

		await user.pointer([
			{ keys: "[MouseLeft>]", target: getDialog() },
			{ keys: "[/MouseLeft]", target: getContent() },
		]);

		expect(requestClose).not.toHaveBeenCalled();
	});

	it("closes on Escape", () => {
		renderDialog();

		fireEvent.keyDown(getContent(), { code: "Escape" });

		expect(requestClose).toHaveBeenCalledOnce();
	});

	it("ignores other keys", () => {
		renderDialog();

		fireEvent.keyDown(getContent(), { code: "KeyA" });
		fireEvent.keyDown(getContent(), { code: "Enter" });

		expect(requestClose).not.toHaveBeenCalled();
	});
});
