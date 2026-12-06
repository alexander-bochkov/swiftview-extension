import {
	act,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CLIP, PHOTO } from "@/shared/test-fixtures";
import type { MediaCandidate, Nullable } from "@/shared/types";
import type { MediaProbe } from "./use-media-probe";
import { Viewer } from "./viewer";

type ImageViewerProps = {
	readonly containerRef: { readonly current: HTMLElement | null };
	readonly image: HTMLImageElement;
	readonly onClose: () => void;
};

type VideoViewerProps = {
	readonly onClose: () => void;
	readonly video: HTMLVideoElement;
};

const mocks = vi.hoisted(() => ({
	ImageViewer: vi.fn<(props: ImageViewerProps) => string>(() => "image viewer"),
	useMediaProbe: vi.fn<() => MediaProbe>(() => ({ status: "loading" })),
	VideoViewer: vi.fn<(props: VideoViewerProps) => string>(() => "video viewer"),
}));

vi.mock("./image-viewer", () => ({ ImageViewer: mocks.ImageViewer }));
vi.mock("./video-viewer", () => ({ VideoViewer: mocks.VideoViewer }));
vi.mock("./use-media-probe", () => ({ useMediaProbe: mocks.useMediaProbe }));

// The buttons contain only an icon, so render its name to make them queryable.
vi.mock("./components/icon", async (importOriginal) => ({
	...(await importOriginal<typeof import("./components/icon")>()),
	Icon: ({ name }: { name: string }) => name,
}));

describe("Viewer", () => {
	const onClose = vi.fn();

	beforeEach(() => {
		// jsdom doesn't implement the modal dialog and animations.
		HTMLDialogElement.prototype.showModal = function () {
			this.open = true;
		};
		HTMLDialogElement.prototype.close = function () {
			this.open = false;
		};
		HTMLDialogElement.prototype.getAnimations = () => [];
	});

	const renderViewer = (
		probe: MediaProbe,
		candidates: MediaCandidate[] = [PHOTO],
		coverUrl: Nullable<string> = null,
	) => {
		mocks.useMediaProbe.mockReturnValue(probe);

		return render(
			<Viewer candidates={candidates} coverUrl={coverUrl} onClose={onClose} />,
		);
	};

	// The cover image is decorative, so it has no role of its own.
	const queryCoverImage = () =>
		screen.queryByRole("presentation", { hidden: true });

	const getImageViewerProps = (): ImageViewerProps => {
		const props = mocks.ImageViewer.mock.lastCall?.[0];
		if (!props) throw new Error("ImageViewer was not rendered");

		return props;
	};

	const getVideoViewerProps = (): VideoViewerProps => {
		const props = mocks.VideoViewer.mock.lastCall?.[0];
		if (!props) throw new Error("VideoViewer was not rendered");

		return props;
	};

	// The toolbar opens on a right-click in the overlay.
	const openToolbar = () => {
		const dialog = document.querySelector("dialog");
		if (!dialog) throw new Error("The overlay is not rendered");

		fireEvent.contextMenu(dialog);
	};

	const getButtonNames = () =>
		screen.getAllByRole("button").map((button) => button.textContent);

	it("probes the candidates", () => {
		renderViewer({ status: "loading" }, [CLIP, PHOTO]);

		expect(mocks.useMediaProbe).toHaveBeenCalledWith([CLIP, PHOTO]);
	});

	it("shows only Exit in the toolbar", () => {
		renderViewer({ status: "loading" });

		openToolbar();

		expect(getButtonNames()).toEqual(["Exit"]);
	});

	it("closes on Exit", async () => {
		const user = userEvent.setup();
		renderViewer({ status: "loading" });

		openToolbar();
		await user.click(screen.getByRole("button", { name: "Exit SwiftView" }));

		await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
	});

	describe("while probing", () => {
		it("shows the loader", () => {
			renderViewer({ status: "loading" });

			expect(screen.getByText("spinner")).toBeDefined();
		});

		it("shows the cover", () => {
			renderViewer({ status: "loading" }, [PHOTO], PHOTO.url);

			expect(queryCoverImage()?.getAttribute("src")).toBe(PHOTO.url);
		});
	});

	describe("with an image", () => {
		const image = document.createElement("img");

		it("hands it to the image viewer in the overlay", () => {
			renderViewer({ element: image, status: "loaded" });

			expect(screen.getByText("image viewer")).toBeDefined();
			expect(getImageViewerProps()).toMatchObject({ image });
			expect(getImageViewerProps().containerRef.current).toBeInstanceOf(
				HTMLDialogElement,
			);
		});

		it("shows neither the loader nor its own toolbar", () => {
			renderViewer({ element: image, status: "loaded" });

			openToolbar();

			expect(screen.queryByText("spinner")).toBeNull();
			expect(screen.queryByRole("toolbar")).toBeNull();
		});

		it("closes when the image viewer asks to", async () => {
			renderViewer({ element: image, status: "loaded" });

			act(() => getImageViewerProps().onClose());

			await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
		});
	});

	describe("with a video", () => {
		const video = document.createElement("video");

		it("hands it to the video viewer", () => {
			renderViewer({ element: video, status: "loaded" });

			expect(screen.getByText("video viewer")).toBeDefined();
			expect(getVideoViewerProps()).toMatchObject({ video });
		});

		it("shows neither the loader nor its own toolbar", () => {
			renderViewer({ element: video, status: "loaded" });

			openToolbar();

			expect(screen.queryByText("spinner")).toBeNull();
			expect(screen.queryByRole("toolbar")).toBeNull();
		});

		it("closes when the video viewer asks to", async () => {
			renderViewer({ element: video, status: "loaded" });

			act(() => getVideoViewerProps().onClose());

			await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
		});
	});

	describe("when nothing loaded", () => {
		it("tells that the media couldn't be opened", () => {
			renderViewer({ status: "failed" });

			expect(
				screen.getByText("Couldn't open the image or video"),
			).toBeDefined();
		});

		it("hides the loader", () => {
			renderViewer({ status: "failed" });

			expect(screen.queryByText("spinner")).toBeNull();
		});

		it("drops the cover", () => {
			const { rerender } = renderViewer(
				{ status: "loading" },
				[PHOTO],
				PHOTO.url,
			);

			mocks.useMediaProbe.mockReturnValue({ status: "failed" });
			rerender(
				<Viewer candidates={[PHOTO]} coverUrl={PHOTO.url} onClose={onClose} />,
			);

			expect(queryCoverImage()).toBeNull();
		});
	});
});
