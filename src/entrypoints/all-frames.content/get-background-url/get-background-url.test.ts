import { describe, expect, it } from "vitest";
import { CLIP_URL, PHOTO_URL } from "@/shared/test-fixtures";
import { getBackgroundUrl } from "./get-background-url";

const POSTER_URL = "https://example.com/poster.png";

describe("getBackgroundUrl", () => {
	it("returns the url of the menu for an image", () => {
		const image = document.createElement("img");

		expect(getBackgroundUrl(image, PHOTO_URL)).toBe(PHOTO_URL);
	});

	it("returns the poster for a video", () => {
		const video = document.createElement("video");
		video.poster = POSTER_URL;

		expect(getBackgroundUrl(video, CLIP_URL)).toBe(POSTER_URL);
	});

	it("returns null for a video without a poster", () => {
		const video = document.createElement("video");

		expect(getBackgroundUrl(video, CLIP_URL)).toBeNull();
	});
});
