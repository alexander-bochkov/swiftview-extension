import { MEDIA_TYPE } from "@/shared/constants";
import { sendMessage } from "@/shared/messaging";
import type { MediaCandidate, ViewerData } from "@/shared/types";

export const prepareViewerData = async (
	tabId: number,
	frameId: number,
	srcCandidate: MediaCandidate,
): Promise<ViewerData> => {
	const fallback: ViewerData = {
		backgroundUrl:
			srcCandidate.type === MEDIA_TYPE.IMAGE ? srcCandidate.url : null,
		candidates: [srcCandidate],
	};

	try {
		const response = await sendMessage(
			"PREPARE_VIEWER_DATA",
			srcCandidate.url,
			{ frameId, tabId },
		);
		return response ?? fallback;
	} catch {
		return fallback;
	}
};
