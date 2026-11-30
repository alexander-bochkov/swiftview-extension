import type { MediaCandidate } from "./media";
import type { Nullable } from "./utility";

export type ViewerData = Readonly<{
	backgroundUrl: Nullable<string>;
	candidates: MediaCandidate[];
}>;
