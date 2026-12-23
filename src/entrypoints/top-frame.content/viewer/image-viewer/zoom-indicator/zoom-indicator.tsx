import clsx from "clsx/lite";
import { useEffect, useState } from "react";
import { formatZoom } from "../format-zoom";
import styles from "./zoom-indicator.module.css";

type ZoomIndicatorProps = {
	scale: number;
};

// In ms, from the last change of the zoom.
const VISIBLE_DURATION = 1200;

// Shows the zoom for a moment when the viewer opens and when the zoom changes.
export const ZoomIndicator = ({ scale }: ZoomIndicatorProps) => {
	const [isVisible, setIsVisible] = useState(true);

	// biome-ignore lint/correctness/useExhaustiveDependencies: a change of the scale shows the indicator again.
	useEffect(() => {
		setIsVisible(true);
		const timer = setTimeout(() => setIsVisible(false), VISIBLE_DURATION);

		return () => clearTimeout(timer);
	}, [scale]);

	// The zoom button of the toolbar tells the zoom to assistive technologies.
	return (
		<div
			aria-hidden="true"
			className={clsx(styles.indicator, isVisible && styles.visible)}
		>
			{formatZoom(scale)}
		</div>
	);
};
