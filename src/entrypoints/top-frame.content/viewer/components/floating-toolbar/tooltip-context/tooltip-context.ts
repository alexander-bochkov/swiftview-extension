import { createContext, useContext } from "react";

type TooltipContextValue = {
	hide: () => void;
	show: (anchor: HTMLElement, text: string) => void;
};

export const TooltipContext = createContext<TooltipContextValue>({
	hide: () => {},
	show: () => {},
});

export const useTooltip = (): TooltipContextValue => useContext(TooltipContext);
