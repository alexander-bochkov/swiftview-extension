import clsx from "clsx/lite";
import type { ComponentProps } from "react";
import { useTooltip } from "../../tooltip-context";
import styles from "./toolbar-button.module.css";

type ToolbarButtonProps = Pick<
	ComponentProps<"button">,
	"children" | "className" | "onClick"
> & {
	label: string;
	// Shown on hover, the label by default.
	tooltip?: string;
};

export const ToolbarButton = ({
	className,
	label,
	tooltip = label,
	...props
}: ToolbarButtonProps) => {
	const { hide, show } = useTooltip();

	return (
		<button
			{...props}
			aria-label={label}
			className={clsx(styles.button, className)}
			onPointerEnter={(e) => show(e.currentTarget, tooltip)}
			onPointerLeave={hide}
			type="button"
		/>
	);
};
