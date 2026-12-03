import type { MediaCandidate } from "./media";
import type { Nullable } from "./utility";

export type ViewerData = Readonly<{
	candidates: MediaCandidate[];
	coverUrl: Nullable<string>;
}>;
