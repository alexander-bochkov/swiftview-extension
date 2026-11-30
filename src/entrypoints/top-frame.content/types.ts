import type { ViewerData } from "@/shared/types";

export type ViewerProps = ViewerData & {
	onClose: () => void;
};
