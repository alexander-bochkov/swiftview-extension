import { type ReactNode, type RefObject, useMemo, useState } from "react";
import type { Nullable, Point } from "@/shared/types";
import { Icon } from "../../../icon";
import { usePlacement } from "../../hooks";
import { TooltipContext } from "../../tooltip-context";
import { ToolbarButton } from "../toolbar-button";
import { ToolbarSeparator } from "../toolbar-separator";
import { Tooltip } from "../tooltip";
import styles from "./bar.module.css";

type BarProps = {
	children?: ReactNode;
	onExit: () => void;
	point: Point;
	ref: RefObject<Nullable<HTMLDivElement>>;
};

type TooltipState = {
	anchor: HTMLElement;
	text: string;
};

// The open toolbar. Mounted on each opening, so nothing of the last one stays,
// e.g. the tooltip of a button that was hovered when it closed.
export const Bar = ({ children, onExit, point, ref }: BarProps) => {
	const [tooltip, setTooltip] = useState<Nullable<TooltipState>>(null);

	usePlacement({ barRef: ref, point });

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
				ref={ref}
				role="toolbar"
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
			{tooltip && <Tooltip {...tooltip} barRef={ref} />}
		</TooltipContext>
	);
};
