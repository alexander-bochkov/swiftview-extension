import { type RefObject, useEffect, useState } from "react";
import type { Nullable } from "@/shared/types";
import { ScrollbarHider } from "./scrollbar-hider";

type UseOpenCloseOptions = {
	dialogRef: RefObject<Nullable<HTMLDialogElement>>;
	onClose: () => void;
};

type UseOpenCloseReturn = {
	requestClose: () => void;
};

export const useOpenClose = ({
	dialogRef,
	onClose,
}: UseOpenCloseOptions): UseOpenCloseReturn => {
	const [scrollbarHider] = useState(() => new ScrollbarHider());

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (!dialog.open) dialog.showModal();

		// The scrollbars are hidden after the fade in, so the page reflows behind
		// the dialog.
		const transitions = dialog.getAnimations().map(({ finished }) => finished);

		const controller = new AbortController();

		Promise.allSettled(transitions).then(() => {
			if (controller.signal.aborted || !dialog.open) return;

			scrollbarHider.hide();
		});

		return () => {
			controller.abort();
			scrollbarHider.restore();
		};
	}, [dialogRef, scrollbarHider]);

	const requestClose = (): void => {
		const dialog = dialogRef.current;

		if (!dialog?.open) return;

		// Before the fade, while the dialog still covers the page reflow.
		scrollbarHider.restore();
		dialog.close();

		// The close starts the transitions. A cancelled one rejects, so they're
		// awaited with allSettled.
		const transitions = dialog.getAnimations().map(({ finished }) => finished);

		Promise.allSettled(transitions).then(() => {
			// The dialog may have been removed in the meantime, together with
			// whatever `onClose` would close.
			if (dialog.isConnected) onClose();
		});
	};

	return { requestClose };
};
