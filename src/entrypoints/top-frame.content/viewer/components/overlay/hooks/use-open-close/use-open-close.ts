import { type RefObject, useEffect, useState } from "react";
import type { Nullable } from "@/shared/types";
import { runAfterAnimations } from "../../../../utils";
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
		const cancel = runAfterAnimations(dialog, () => {
			if (dialog.open) scrollbarHider.hide();
		});

		return () => {
			cancel();
			scrollbarHider.restore();
		};
	}, [dialogRef, scrollbarHider]);

	const requestClose = (): void => {
		const dialog = dialogRef.current;

		if (!dialog?.open) return;

		// Before the fade, while the dialog still covers the page reflow.
		scrollbarHider.restore();
		dialog.close();

		runAfterAnimations(dialog, () => {
			// The dialog may have been removed in the meantime, together with
			// whatever `onClose` would close.
			if (dialog.isConnected) onClose();
		});
	};

	return { requestClose };
};
