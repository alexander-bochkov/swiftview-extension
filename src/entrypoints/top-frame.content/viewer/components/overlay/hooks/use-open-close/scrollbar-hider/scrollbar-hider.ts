import type { Point } from "@/shared/types";

type Style = Readonly<{
	priority: string;
	property: string;
	value: string;
}>;

// Hides the scrollbars of the page while the viewer is open. Not with
// `overflow: hidden`, which misses pages that scroll an inner element; the
// scrolling itself is prevented by ViewerIsolator. The page reflows behind the
// overlay.
export class ScrollbarHider {
	private isHidden = false;
	private scrollPosition: Point = { x: 0, y: 0 };
	private styles: Style[] = [];

	hide(): void {
		if (this.isHidden) return;

		this.isHidden = true;
		this.scrollPosition = { x: window.scrollX, y: window.scrollY };

		this.setStyle("scrollbar-width", "none");
	}

	restore(): void {
		if (!this.isHidden) return;

		this.isHidden = false;

		this.restoreStyles();
		this.restoreScrollPosition();
	}

	private setStyle(property: string, value: string): void {
		const { style } = document.documentElement;

		this.styles.push({
			priority: style.getPropertyPriority(property),
			property,
			value: style.getPropertyValue(property),
		});

		style.setProperty(property, value, "important");
	}

	private restoreStyles(): void {
		const { style } = document.documentElement;

		// An empty value removes the property, when the page had none.
		this.styles.forEach(({ priority, property, value }) => {
			style.setProperty(property, value, priority);
		});

		this.styles = [];
	}

	// Hidden scrollbars grow the viewport, so a page scrolled to the end is
	// pulled back. Its content may also reflow to a different height.
	private restoreScrollPosition(): void {
		const { x, y } = this.scrollPosition;

		if (window.scrollX === x && window.scrollY === y) return;

		window.scrollTo({ behavior: "instant", left: x, top: y });
	}
}
