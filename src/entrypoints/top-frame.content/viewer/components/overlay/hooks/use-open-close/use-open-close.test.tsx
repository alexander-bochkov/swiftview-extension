import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useOpenClose } from "./use-open-close";

const mocks = vi.hoisted(() => ({
	hide: vi.fn(),
	restore: vi.fn(),
}));

// The page styles it changes are covered by its own tests.
vi.mock("./scrollbar-hider", () => ({
	ScrollbarHider: class {
		hide = mocks.hide;
		restore = mocks.restore;
	},
}));

// A transition whose end the test controls.
const createTransition = () => {
	const { promise, reject, resolve } = Promise.withResolvers<Animation>();

	return {
		cancel: () => reject(new DOMException("", "AbortError")),
		end: () => resolve({} as Animation),
		transition: { finished: promise } as Animation,
	};
};

// A dialog with a button that requests the close.
const TestDialog = ({ onClose }: { onClose: () => void }) => {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const { requestClose } = useOpenClose({ dialogRef, onClose });

	return (
		<dialog ref={dialogRef}>
			<button onClick={requestClose} type="button">
				close
			</button>
		</dialog>
	);
};

describe("useOpenClose", () => {
	const onClose = vi.fn();

	// jsdom doesn't implement showModal and close, so emulate their effect on
	// `open`.
	const showModal = vi.fn(function (this: HTMLDialogElement) {
		this.open = true;
	});

	const close = vi.fn(function (this: HTMLDialogElement) {
		this.open = false;
	});

	// jsdom doesn't implement animations either: no transitions by default.
	const getAnimations = vi.fn((): Animation[] => []);

	beforeEach(() => {
		HTMLDialogElement.prototype.showModal = showModal;
		HTMLDialogElement.prototype.close = close;
		HTMLDialogElement.prototype.getAnimations = getAnimations;
	});

	afterEach(() => {
		// Also drops the transitions a test set, so the next one starts without.
		vi.resetAllMocks();
	});

	const renderDialog = () => render(<TestDialog onClose={onClose} />);

	const renderInStrictMode = () =>
		render(
			<StrictMode>
				<TestDialog onClose={onClose} />
			</StrictMode>,
		);

	// A closing dialog is excluded from the accessibility tree.
	const requestClose = async () => {
		const user = userEvent.setup();
		await user.click(
			screen.getByRole("button", { hidden: true, name: "close" }),
		);
	};

	describe("opening", () => {
		it("opens the dialog as modal on mount", () => {
			renderDialog();

			expect(showModal).toHaveBeenCalledOnce();
		});

		it("does not call showModal again for a dialog that is already open", () => {
			// Strict Mode runs the effect twice.
			renderInStrictMode();

			expect(showModal).toHaveBeenCalledOnce();
		});
	});

	describe("closing", () => {
		it("closes the dialog natively to start the transition", async () => {
			renderDialog();

			await requestClose();

			expect(close).toHaveBeenCalledOnce();
		});

		it("reports the close once the transitions end", async () => {
			const fade = createTransition();
			const move = createTransition();
			getAnimations.mockReturnValue([fade.transition, move.transition]);
			renderDialog();

			await requestClose();
			await act(async () => fade.end());

			expect(onClose).not.toHaveBeenCalled();

			await act(async () => move.end());

			expect(onClose).toHaveBeenCalledOnce();
		});

		it("reports the close when a transition is cancelled", async () => {
			const fade = createTransition();
			getAnimations.mockReturnValue([fade.transition]);
			renderDialog();

			await requestClose();
			await act(async () => fade.cancel());

			expect(onClose).toHaveBeenCalledOnce();
		});

		it("ignores another close while closing", async () => {
			const fade = createTransition();
			getAnimations.mockReturnValue([fade.transition]);
			renderDialog();

			await requestClose();
			await requestClose();
			await act(async () => fade.end());

			expect(close).toHaveBeenCalledOnce();
			expect(onClose).toHaveBeenCalledOnce();
		});

		it("does not report a close after the dialog is removed", async () => {
			const fade = createTransition();
			getAnimations.mockReturnValue([fade.transition]);
			const { unmount } = renderDialog();

			await requestClose();
			unmount();
			await act(async () => fade.end());

			expect(onClose).not.toHaveBeenCalled();
		});
	});

	describe("scrollbars", () => {
		it("hides the scrollbars of the page once the dialog has faded in", async () => {
			const fade = createTransition();
			getAnimations.mockReturnValueOnce([fade.transition]);
			renderDialog();

			expect(showModal).toHaveBeenCalledOnce();
			expect(mocks.hide).not.toHaveBeenCalled();

			await act(async () => fade.end());

			expect(mocks.hide).toHaveBeenCalledOnce();
		});

		it("hides them right away without transitions", async () => {
			renderDialog();

			await vi.waitFor(() => expect(mocks.hide).toHaveBeenCalledOnce());
		});

		it("hides them once in Strict Mode", async () => {
			renderInStrictMode();

			await vi.waitFor(() => expect(mocks.hide).toHaveBeenCalledOnce());
		});

		it("restores them before the dialog fades out", async () => {
			renderDialog();
			await vi.waitFor(() => expect(mocks.hide).toHaveBeenCalledOnce());

			await requestClose();

			expect(mocks.restore).toHaveBeenCalledOnce();
			expect(mocks.restore).toHaveBeenCalledBefore(close);
		});

		it("doesn't hide them when the dialog closes during the fade in", async () => {
			const fade = createTransition();
			getAnimations.mockReturnValueOnce([fade.transition]);
			renderDialog();

			await requestClose();
			await act(async () => fade.cancel());

			expect(mocks.hide).not.toHaveBeenCalled();
		});

		it("doesn't hide them when the dialog is removed during the fade in", async () => {
			const fade = createTransition();
			getAnimations.mockReturnValueOnce([fade.transition]);
			const { unmount } = renderDialog();

			unmount();
			await act(async () => fade.end());

			expect(mocks.hide).not.toHaveBeenCalled();
		});

		it("restores them on unmount", () => {
			const { unmount } = renderDialog();

			unmount();

			expect(mocks.restore).toHaveBeenCalledOnce();
		});
	});
});
