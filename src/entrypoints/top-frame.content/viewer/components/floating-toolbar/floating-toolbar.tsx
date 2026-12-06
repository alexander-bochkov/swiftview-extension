import { type ReactNode, useMemo, useRef, useState } from "react";
import type { Nullable, Point } from "@/shared/types";
import { Icon } from "../icon";
import { ToolbarButton, ToolbarSeparator, Tooltip } from "./components";
import styles from "./floating-toolbar.module.css";
import { TooltipContext } from "./tooltip-context";

type FloatingToolbarProps = {
	// The tools of the media, ahead of Exit.
	children?: ReactNode;
	onExit: () => void;
};

type TooltipState = {
	anchor: HTMLElement;
	text: string;
};

// Temporary, until the toolbar opens at the pointer.
const POSITION: Point = { x: 16, y: 16 };

export const FloatingToolbar = ({ children, onExit }: FloatingToolbarProps) => {
	const barRef = useRef<HTMLDivElement>(null);
	const [tooltip, setTooltip] = useState<Nullable<TooltipState>>(null);

	const tooltipContext = useMemo(
		() => ({
			hide: () => setTooltip(null),
			show: (anchor: HTMLElement, text: string) => setTooltip({ anchor, text }),
		}),
		[],
	);

	return (
		<TooltipContext value={tooltipContext}>
			<div
				aria-label={i18n.t("viewer.toolbar.label")}
				className={styles.bar}
				ref={barRef}
				role="toolbar"
				style={{ left: POSITION.x, top: POSITION.y }}
			>
				<span aria-hidden="true" className={styles.grip}>
					<Icon name="grip" />
				</span>
				{children}
				{children && <ToolbarSeparator />}
				<ToolbarButton
					className={styles.exit}
					label={i18n.t("viewer.toolbar.exit_tooltip")}
					onClick={onExit}
				>
					{i18n.t("viewer.toolbar.exit")}
				</ToolbarButton>
			</div>
			{tooltip && <Tooltip {...tooltip} barRef={barRef} />}
		</TooltipContext>
	);
};
