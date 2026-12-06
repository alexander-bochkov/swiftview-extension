import { Icon, ToolbarButton, ToolbarSeparator } from "../../components";
import type { FlipDirection, RotateDirection } from "../types";
import styles from "./image-tools.module.css";

type ImageToolsProps = {
	onFlip: (direction: FlipDirection) => void;
	onRotate: (direction: RotateDirection) => void;
	onToggleZoom: () => void;
	scale: number;
};

const formatter = new Intl.NumberFormat(browser.i18n.getUILanguage(), {
	maximumFractionDigits: 0,
	style: "percent",
});

const formatZoom = (scale: number): string =>
	formatter.format(Math.max(0.01, scale));

// The tools of the image viewer, for the toolbar.
export const ImageTools = ({
	onFlip,
	onRotate,
	onToggleZoom,
	scale,
}: ImageToolsProps) => {
	const zoom = formatZoom(scale);
	const toggleZoom = i18n.t("viewer.toolbar.toggle_zoom");

	return (
		<>
			<ToolbarButton
				label={i18n.t("viewer.toolbar.rotate_counterclockwise")}
				onClick={() => onRotate("left")}
			>
				<Icon name="rotate-counterclockwise" />
			</ToolbarButton>
			<ToolbarButton
				label={i18n.t("viewer.toolbar.rotate_clockwise")}
				onClick={() => onRotate("right")}
			>
				<Icon name="rotate-clockwise" />
			</ToolbarButton>
			<ToolbarButton
				label={i18n.t("viewer.toolbar.flip_horizontal")}
				onClick={() => onFlip("horizontal")}
			>
				<Icon name="flip-horizontal" />
			</ToolbarButton>
			<ToolbarButton
				label={i18n.t("viewer.toolbar.flip_vertical")}
				onClick={() => onFlip("vertical")}
			>
				<Icon name="flip-vertical" />
			</ToolbarButton>
			<ToolbarSeparator />
			<ToolbarButton
				className={styles.zoom}
				label={`${i18n.t("viewer.toolbar.zoom")} ${zoom}. ${toggleZoom}`}
				onClick={onToggleZoom}
				tooltip={toggleZoom}
			>
				{zoom}
			</ToolbarButton>
		</>
	);
};
