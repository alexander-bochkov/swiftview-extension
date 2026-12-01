import { type RefObject, useEffect } from "react";
import type { Nullable } from "@/shared/types";
import { runAfterAnimations } from "../../../../utils";
import { useScrollbarHider } from "./use-scrollbar-hider";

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
	const { hide: hideScrollbars, restore: restoreScrollbars } =
		useScrollbarHider();

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (!dialog.open) dialog.showModal();

		// After the fade in, so the page reflows behind the dialog.
		return runAfterAnimations(dialog, () => {
			if (dialog.open) hideScrollbars();
		});
	}, [dialogRef, hideScrollbars]);

	const requestClose = (): void => {
		const dialog = dialogRef.current;

		if (!dialog?.open) return;

		// Before the fade out, so the page reflows behind the dialog.
		restoreScrollbars();
		dialog.close();

		runAfterAnimations(dialog, () => {
			if (dialog.isConnected) onClose();
		});
	};

	return { requestClose };
};
