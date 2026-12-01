import { beforeEach, describe, expect, it, vi } from "vitest";
import { MEDIA_TYPE } from "@/shared/constants";
import { CLIP, PHOTO, PHOTO_URL } from "@/shared/test-fixtures";
import type { ViewerData } from "@/shared/types";
import { prepareViewerData } from "./prepare-viewer-data";

const mocks = vi.hoisted(() => ({
	sendMessage: vi.fn<(...args: unknown[]) => Promise<unknown>>(),
}));

vi.mock("@/shared/messaging", () => ({ sendMessage: mocks.sendMessage }));

const FRAME_ID = 5;
const LARGE_URL = "https://example.com/photo-large.png";
const TAB_ID = 7;

const LARGE = { type: MEDIA_TYPE.IMAGE, url: LARGE_URL };

const VIEWER_DATA: ViewerData = {
	backgroundUrl: PHOTO_URL,
	candidates: [LARGE, PHOTO],
};

beforeEach(() => {
	mocks.sendMessage.mockResolvedValue(VIEWER_DATA);
});

describe("prepareViewerData", () => {
	it("asks the frame of the menu with the url of the menu", async () => {
		await prepareViewerData(TAB_ID, FRAME_ID, PHOTO);

		expect(mocks.sendMessage).toHaveBeenCalledExactlyOnceWith(
			"PREPARE_VIEWER_DATA",
			PHOTO_URL,
			{ frameId: FRAME_ID, tabId: TAB_ID },
		);
	});

	it("returns the data of the frame", async () => {
		expect(await prepareViewerData(TAB_ID, FRAME_ID, PHOTO)).toBe(VIEWER_DATA);
	});

	describe.each([
		[
			"when the frame has no media",
			() => mocks.sendMessage.mockResolvedValueOnce(null),
		],
		[
			"without a script in the frame",
			() =>
				mocks.sendMessage.mockRejectedValueOnce(new Error("No receiving end")),
		],
	])("%s", (_, setUp) => {
		beforeEach(setUp);

		it("returns the image of the menu as the background", async () => {
			expect(await prepareViewerData(TAB_ID, FRAME_ID, PHOTO)).toEqual({
				backgroundUrl: PHOTO_URL,
				candidates: [PHOTO],
			});
		});

		// The poster is known only from the element.
		it("returns the video of the menu without a background", async () => {
			expect(await prepareViewerData(TAB_ID, FRAME_ID, CLIP)).toEqual({
				backgroundUrl: null,
				candidates: [CLIP],
			});
		});
	});
});
