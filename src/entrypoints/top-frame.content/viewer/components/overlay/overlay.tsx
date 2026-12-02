import clsx from "clsx/lite";
import { type ReactNode, type RefObject, useRef } from "react";
import type { Nullable } from "@/shared/types";
import { Background } from "./components";
import { useCloseTriggers, useOpenClose, useViewportSize } from "./hooks";
import styles from "./overlay.module.css";

type OverlayChildrenProps = {
	containerRef: RefObject<Nullable<HTMLElement>>;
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

	const { requestClose } = useOpenClose({ dialogRef: ref, onClose });
	const closeTriggerProps = useCloseTriggers({ requestClose });
	const { height, width } = useViewportSize();

	return (
		<dialog
			{...closeTriggerProps}
			className={clsx(styles.overlay, className)}
			closedby="none"
			ref={ref}
			style={{ height, width }}
		>
			{backgroundUrl && <Background url={backgroundUrl} />}
			{children?.({ containerRef: ref, onRequestClose: requestClose })}
		</dialog>
	);
};
