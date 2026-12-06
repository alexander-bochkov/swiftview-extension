import { type ReactNode, type RefObject, useRef } from "react";
import type { Nullable } from "@/shared/types";
import { Bar } from "./components";
import { useToolbarTriggers } from "./hooks";

type FloatingToolbarProps = {
	// The tools of the media, ahead of Exit.
	children?: ReactNode;
	containerRef: RefObject<Nullable<HTMLElement>>;
	onExit: () => void;
};

// Opens on a right-click in the container.
export const FloatingToolbar = ({
	children,
	containerRef,
	onExit,
}: FloatingToolbarProps) => {
	const barRef = useRef<HTMLDivElement>(null);
	const { openPoint } = useToolbarTriggers({ barRef, containerRef });

	return (
		openPoint && (
			<Bar onExit={onExit} point={openPoint} ref={barRef}>
				{children}
			</Bar>
		)
	);
};
