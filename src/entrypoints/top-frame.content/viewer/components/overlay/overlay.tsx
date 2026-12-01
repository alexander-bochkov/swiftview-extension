import clsx from "clsx/lite";
import { type ReactNode, useRef } from "react";
import { KEY_CODE } from "@/shared/constants";
import type { Nullable } from "@/shared/types";
import { Background } from "./components";
import { useOpenClose, useViewportSize } from "./hooks";
import styles from "./overlay.module.css";

type OverlayChildrenProps = {
	onRequestClose: () => void;
};

type OverlayProps = {
	backgroundUrl: Nullable<string>;
	children?: (props: OverlayChildrenProps) => ReactNode;
	className?: string;
	onClose: () => void;
};

export const Overlay = ({
	backgroundUrl,
	children,
	className,
	onClose,
}: OverlayProps) => {
	const ref = useRef<HTMLDialogElement>(null);
	const isBackdropPressRef = useRef(false);

	const { height, width } = useViewportSize();

	const { requestClose } = useOpenClose({ dialogRef: ref, onClose });

	return (
		<dialog
			className={clsx(styles.overlay, className)}
			closedby="none"
			onClick={({ currentTarget, target }) => {
				if (target === currentTarget && isBackdropPressRef.current) {
					requestClose();
				}
			}}
			onKeyDown={({ code }) => {
				if (code === KEY_CODE.ESCAPE) requestClose();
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
			{backgroundUrl && <Background url={backgroundUrl} />}
			{children?.({ onRequestClose: requestClose })}
		</dialog>
	);
};
