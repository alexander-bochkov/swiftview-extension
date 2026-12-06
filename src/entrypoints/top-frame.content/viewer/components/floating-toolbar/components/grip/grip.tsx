import type { RefObject } from "react";
import type { Nullable } from "@/shared/types";
import { Icon } from "../../../icon";
import { useGripDrag } from "../../hooks";
import { useTooltip } from "../../tooltip-context";
import styles from "./grip.module.css";

type GripProps = {
	barRef: RefObject<Nullable<HTMLElement>>;
};

export const Grip = ({ barRef }: GripProps) => {
	const { hide } = useTooltip();
	const dragProps = useGripDrag({ barRef, onDragStart: hide });

	return (
		<span {...dragProps} aria-hidden="true" className={styles.grip}>
			<Icon name="grip" />
		</span>
	);
};
