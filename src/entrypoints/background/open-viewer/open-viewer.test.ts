import { beforeEach, describe, expect, it, vi } from "vitest";
import { PHOTO, PHOTO_URL } from "@/shared/test-fixtures";
import type { ViewerData } from "@/shared/types";
import { openViewer } from "./open-viewer";

const mocks = vi.hoisted(() => ({
	sendMessage: vi.fn<(...args: unknown[]) => Promise<unknown>>(),
}));

vi.mock("@/shared/messaging", () => ({ sendMessage: mocks.sendMessage }));

const TAB_ID = 7;

const VIEWER_DATA: ViewerData = {
	backgroundUrl: PHOTO_URL,
	candidates: [PHOTO],
};

beforeEach(() => {
	mocks.sendMessage.mockResolvedValue(true);
});

describe("openViewer", () => {
	it("sends the viewer data to the top frame", async () => {
		await openViewer(TAB_ID, VIEWER_DATA);

		expect(mocks.sendMessage).toHaveBeenCalledExactlyOnceWith(
			"OPEN_VIEWER",
			VIEWER_DATA,
			{ frameId: 0, tabId: TAB_ID },
		);
	});

	it("tells that the viewer opened", async () => {
		expect(await openViewer(TAB_ID, VIEWER_DATA)).toBe("opened");
	});

	it("tells that the viewer is already open", async () => {
		mocks.sendMessage.mockResolvedValueOnce(false);

		expect(await openViewer(TAB_ID, VIEWER_DATA)).toBe("already-open");
	});

	it("tells that there's no script in the top frame", async () => {
		mocks.sendMessage.mockRejectedValueOnce(new Error("No receiving end"));

		expect(await openViewer(TAB_ID, VIEWER_DATA)).toBe("unreachable");
	});
});
