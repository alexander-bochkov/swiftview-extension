import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Nullable } from "@/shared/types";
import { FloatingToolbar } from "./floating-toolbar";

describe("FloatingToolbar", () => {
	const onExit = vi.fn();

	afterEach(() => {
		Reflect.deleteProperty(document, "fullscreenElement");
	});

	// jsdom doesn't implement fullscreen.
	const setFullscreenElement = (el: Nullable<Element>) =>
		Object.defineProperty(document, "fullscreenElement", {
			configurable: true,
			value: el,
		});

	// The toolbar in a container, with a focusable element for the media.
	const renderToolbar = (tools?: ReactNode) => {
		const containerRef = createRef<HTMLDivElement>();

		render(
			<div ref={containerRef}>
				<button type="button">media</button>
				<FloatingToolbar containerRef={containerRef} onExit={onExit}>
					{tools}
				</FloatingToolbar>
			</div>,
		);

		const container = containerRef.current;
		if (!container) throw new Error("The container is not rendered");

		return {
			container,
			media: screen.getByRole("button", { name: "media" }),
		};
	};

	const queryToolbar = () => screen.queryByRole("toolbar");

	const getToolbar = () => screen.getByRole("toolbar");

	// Returns whether the browser's menu would open.
	const rightClick = (target: Element, point = { clientX: 0, clientY: 0 }) => {
		fireEvent.pointerDown(target, { button: 2 });
		return fireEvent.contextMenu(target, point);
	};

	const openToolbar = (target: Element) => {
		rightClick(target, { clientX: 100, clientY: 50 });
		return getToolbar();
	};

	describe("opening", () => {
		it("is closed at first", () => {
			renderToolbar();

			expect(queryToolbar()).toBeNull();
		});

		it("opens on a right-click instead of the browser's menu", () => {
			const { container } = renderToolbar();

			expect(rightClick(container)).toBe(false);
			expect(queryToolbar()).not.toBeNull();
		});

		it("opens on a right-click on the media", () => {
			const { media } = renderToolbar();

			expect(rightClick(media)).toBe(false);
			expect(queryToolbar()).not.toBeNull();
		});

		it("opens at the pointer", () => {
			const { container } = renderToolbar();

			const { style } = openToolbar(container);

			expect({ left: style.left, top: style.top }).toEqual({
				left: "100px",
				top: "50px",
			});
		});

		it("opens at the pointer again, not where it was", () => {
			const { container } = renderToolbar();

			openToolbar(container);
			fireEvent.keyDown(container, { code: "Escape" });
			rightClick(container, { clientX: 300, clientY: 200 });

			expect(getToolbar().style).toMatchObject({ left: "300px", top: "200px" });
		});

		// The video's own fullscreen.
		it("leaves the right-click to the browser in fullscreen", () => {
			const { container, media } = renderToolbar();
			setFullscreenElement(media);

			expect(rightClick(container)).toBe(true);
			expect(queryToolbar()).toBeNull();
		});
	});

	describe("second right-click", () => {
		it("closes the toolbar and opens the browser's menu", () => {
			const { container } = renderToolbar();
			openToolbar(container);

			expect(rightClick(container)).toBe(true);
			expect(queryToolbar()).toBeNull();
		});

		it("opens the browser's menu over the toolbar too", () => {
			const { container } = renderToolbar();
			const toolbar = openToolbar(container);

			expect(rightClick(toolbar)).toBe(true);
			expect(queryToolbar()).toBeNull();
		});

		it("opens the toolbar again on the right-click after", () => {
			const { container } = renderToolbar();
			openToolbar(container);
			rightClick(container);

			expect(rightClick(container)).toBe(false);
			expect(queryToolbar()).not.toBeNull();
		});

		// Ctrl+click is a right-click on a Mac only.
		it("treats Ctrl+click as a left press elsewhere", () => {
			const { container } = renderToolbar();
			openToolbar(container);

			fireEvent.pointerDown(container, { button: 0, ctrlKey: true });

			expect(queryToolbar()).toBeNull();
			expect(fireEvent.click(container)).toBe(false);
		});
	});

	describe("closing", () => {
		it("closes on Escape before the viewer sees the key", () => {
			const onKeyDown = vi.fn();
			const { container } = renderToolbar();
			container.parentElement?.addEventListener("keydown", onKeyDown);
			openToolbar(container);

			fireEvent.keyDown(container, { code: "Escape" });

			expect(queryToolbar()).toBeNull();
			expect(onKeyDown).not.toHaveBeenCalled();

			fireEvent.keyDown(container, { code: "Escape" });

			expect(onKeyDown).toHaveBeenCalledOnce();
		});

		it("stays open on other keys", () => {
			const { container } = renderToolbar();
			openToolbar(container);

			fireEvent.keyDown(container, { code: "Enter" });

			expect(queryToolbar()).not.toBeNull();
		});

		it("closes when the window is resized", () => {
			const { container } = renderToolbar();
			openToolbar(container);

			fireEvent(window, new Event("resize"));

			expect(queryToolbar()).toBeNull();
		});

		it("stays open on the wheel", () => {
			const { container } = renderToolbar();
			openToolbar(container);

			fireEvent.wheel(container, { deltaY: 100 });

			expect(queryToolbar()).not.toBeNull();
		});

		it("stays open on a press inside it", () => {
			const { container } = renderToolbar();
			const toolbar = openToolbar(container);

			fireEvent.pointerDown(toolbar, { button: 0 });

			expect(queryToolbar()).not.toBeNull();
		});

		it("stays open on a middle press", () => {
			const { container } = renderToolbar();
			openToolbar(container);

			fireEvent.pointerDown(container, { button: 1 });

			expect(queryToolbar()).not.toBeNull();
		});
	});

	describe("press outside", () => {
		const listen = (el: Element) => {
			const listener = vi.fn();
			for (const type of ["click", "mousedown", "pointerdown"]) {
				el.addEventListener(type, listener);
			}

			return listener;
		};

		it("only closes the toolbar: the press and its click don't go on", () => {
			const { container, media } = renderToolbar();
			const listener = listen(media);
			openToolbar(container);

			fireEvent.pointerDown(media, { button: 0 });
			const isMouseDownAllowed = fireEvent.mouseDown(media);
			const isClickAllowed = fireEvent.click(media);

			expect(queryToolbar()).toBeNull();
			expect(listener).not.toHaveBeenCalled();
			expect(isMouseDownAllowed).toBe(false);
			expect(isClickAllowed).toBe(false);
		});

		it("lets the next click through", () => {
			const { container, media } = renderToolbar();
			openToolbar(container);
			fireEvent.pointerDown(media, { button: 0 });
			fireEvent.click(media);
			const listener = listen(media);

			fireEvent.pointerDown(media, { button: 0 });
			fireEvent.click(media);

			expect(listener).toHaveBeenCalledTimes(2);
		});
	});

	describe("focus", () => {
		it("returns to the element focused before the right press", () => {
			const { container, media } = renderToolbar();
			media.focus();
			openToolbar(container);
			within(getToolbar()).getByRole("button").focus();

			fireEvent.keyDown(container, { code: "Escape" });

			expect(document.activeElement).toBe(media);
		});

		it("returns after a press outside the toolbar", () => {
			const { container, media } = renderToolbar();
			media.focus();
			openToolbar(container);
			within(getToolbar()).getByRole("button").focus();

			fireEvent.pointerDown(container, { button: 0 });

			expect(document.activeElement).toBe(media);
		});

		it("returns after a second right-click", () => {
			const { container, media } = renderToolbar();
			media.focus();
			openToolbar(container);
			within(getToolbar()).getByRole("button").focus();

			rightClick(container);

			expect(document.activeElement).toBe(media);
		});
	});

	describe("bar", () => {
		const getButtonNames = () =>
			within(getToolbar())
				.getAllByRole("button")
				.map((button) => button.getAttribute("aria-label"));

		it("is labeled", () => {
			const { container } = renderToolbar();
			openToolbar(container);

			expect(screen.getByRole("toolbar", { name: "Viewer tools" })).toBe(
				getToolbar(),
			);
		});

		it("shows only Exit without tools", () => {
			const { container } = renderToolbar();
			openToolbar(container);

			expect(getButtonNames()).toEqual(["Exit SwiftView"]);
			expect(screen.queryByRole("separator")).toBeNull();
		});

		it("shows the tools ahead of Exit, set apart from it", () => {
			const { container } = renderToolbar(
				<button aria-label="Tool" type="button" />,
			);
			openToolbar(container);

			expect(getButtonNames()).toEqual(["Tool", "Exit SwiftView"]);
			expect(screen.getByRole("separator")).toBeDefined();
		});

		it("labels Exit with a word", () => {
			const { container } = renderToolbar();
			openToolbar(container);

			expect(
				screen.getByRole("button", { name: "Exit SwiftView" }).textContent,
			).toBe("Exit");
		});

		it("exits on Exit", async () => {
			const user = userEvent.setup();
			const { container } = renderToolbar();
			openToolbar(container);

			await user.click(screen.getByRole("button", { name: "Exit SwiftView" }));

			expect(onExit).toHaveBeenCalledOnce();
		});

		it("shows a tooltip on hover", () => {
			const { container } = renderToolbar();
			openToolbar(container);

			fireEvent.pointerEnter(
				screen.getByRole("button", { name: "Exit SwiftView" }),
			);

			expect(screen.getByText("Exit SwiftView")).toBeDefined();
		});

		it("drops the tooltip when it closes", () => {
			const { container } = renderToolbar();
			openToolbar(container);
			fireEvent.pointerEnter(
				screen.getByRole("button", { name: "Exit SwiftView" }),
			);

			fireEvent.keyDown(container, { code: "Escape" });
			openToolbar(container);

			expect(screen.queryByText("Exit SwiftView")).toBeNull();
		});
	});
});
