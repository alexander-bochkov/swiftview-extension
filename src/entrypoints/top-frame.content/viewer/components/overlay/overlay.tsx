import clsx from "clsx/lite";
import {
	type ReactNode,
	type RefObject,
	useEffect,
	useImperativeHandle,
	useRef,
} from "react";
import { KEY_CODE } from "@/shared/constants";
import type { Nullable } from "@/shared/types";
import { useViewportSize } from "./hooks";
import styles from "./overlay.module.css";
import { ScrollbarHider } from "./scrollbar-hider";

type OverlayChildrenProps = {
	onRequestClose: () => void;
};

type OverlayProps = {
	backgroundUrl: Nullable<string>;
	children?: (props: OverlayChildrenProps) => ReactNode;
	className?: string;
	externalRef?: RefObject<Nullable<HTMLDialogElement>>;
	onClose: () => void;
};

export const Overlay = ({
	backgroundUrl,
	children,
	className,
	externalRef,
	onClose,
}: OverlayProps) => {
	const ref = useRef<HTMLDialogElement>(null);
	const isBackdropPressRef = useRef(false);

	const { height, width } = useViewportSize();

	// For now, the image viewer uses the dialog as its container. Once it has
	// its own, the dialog won't be exposed.
	useImperativeHandle(externalRef, () => ref.current as HTMLDialogElement, []);

	// Hidden while the overlay is mounted, so any unmount restores them, even
	// one without a close.
	useEffect(() => {
		const scrollbarHider = new ScrollbarHider();
		scrollbarHider.hide();

		return () => scrollbarHider.restore();
	}, []);

	useEffect(() => {
		const dialog = ref.current;
		if (dialog && !dialog.open) dialog.showModal();
	}, []);

	const handleRequestClose = (): void => {
		const dialog = ref.current;

		if (!dialog?.open) return;

		dialog.close();

		// The close starts the transitions, so they can be awaited right away.
		// A cancelled one rejects, so it's settled rather than fulfilled.
		const transitions = dialog.getAnimations().map(({ finished }) => finished);

		Promise.allSettled(transitions).then(() => {
			// The dialog may have been removed in the meantime, together with
			// whatever `onClose` would close.
			if (dialog.isConnected) onClose();
		});
	};

	console.log("backgroundUrl", backgroundUrl);

	return (
		<dialog
			className={clsx(styles.overlay, className)}
			closedby="none"
			onClick={({ currentTarget, target }) => {
				if (target === currentTarget && isBackdropPressRef.current) {
					handleRequestClose();
				}
			}}
			onKeyDown={({ code }) => {
				if (code === KEY_CODE.ESCAPE) handleRequestClose();
			}}
			onPointerDown={({ currentTarget, target }) => {
				isBackdropPressRef.current = target === currentTarget;
			}}
			onPointerUp={({ currentTarget, target }) => {
				isBackdropPressRef.current &&= target === currentTarget;
			}}
			ref={ref}
			style={{ height, width }}
		>
			{children?.({ onRequestClose: handleRequestClose })}
		</dialog>
	);
};
