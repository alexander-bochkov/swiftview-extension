import { type ComponentProps, useRef } from "react";
import { KEY_CODE } from "@/shared/constants";

type UseCloseTriggersOptions = {
	requestClose: () => void;
};

type UseCloseTriggersReturn = Pick<
	ComponentProps<"dialog">,
	"onClick" | "onKeyDown" | "onPointerDown" | "onPointerUp"
>;

export const useCloseTriggers = ({
	requestClose,
}: UseCloseTriggersOptions): UseCloseTriggersReturn => {
	const isBackdropPressRef = useRef(false);

	return {
		onClick: ({ currentTarget, target }) => {
			if (target === currentTarget && isBackdropPressRef.current) {
				requestClose();
			}
		},
		onKeyDown: ({ code }) => {
			if (code === KEY_CODE.ESCAPE) requestClose();
		},
		onPointerDown: ({ currentTarget, target }) => {
			isBackdropPressRef.current = target === currentTarget;
		},
		onPointerUp: ({ currentTarget, target }) => {
			isBackdropPressRef.current &&= target === currentTarget;
		},
	};
};
