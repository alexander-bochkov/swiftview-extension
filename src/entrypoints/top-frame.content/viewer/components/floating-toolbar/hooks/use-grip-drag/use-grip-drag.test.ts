import { act, renderHook } from "@testing-library/react";
import type { MouseEvent, PointerEvent } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useGripDrag } from "./use-grip-drag";

type PointerInit = Partial<
	Pick<PointerEvent, "button" | "clientX" | "clientY" | "pointerId">
>;

// The window is 1000x600, and the bar 300x46 at 100, 50.
describe("useGripDrag", () => {
	const onDragStart = vi.fn();
	const setPointerCapture = vi.fn();

	beforeEach(() => {
		vi.stubGlobal("innerHeight", 600);
		vi.stubGlobal("innerWidth", 1000);
	});

	// jsdom doesn't lay out, so the bar comes with its size and position.
	const createBar = () => {
		const bar = document.createElement("div");
		Object.defineProperties(bar, {
			offsetHeight: { value: 46 },
			offsetLeft: { value: 100 },
			offsetTop: { value: 50 },
			offsetWidth: { value: 300 },
		});

		return bar;
	};

	const renderDrag = () => {
		const bar = createBar();
		const { result } = renderHook(() =>
			useGripDrag({ barRef: { current: bar }, onDragStart }),
		);

		return { bar, result };
	};

	type Rendered = ReturnType<typeof renderDrag>["result"];

	const createPointer = (init: PointerInit = {}) =>
		({
			button: 0,
			clientX: 0,
			clientY: 0,
			currentTarget: { setPointerCapture },
			pointerId: 1,
			...init,
		}) as unknown as PointerEvent<HTMLSpanElement>;

	const down = (result: Rendered, init?: PointerInit) => {
		act(() => result.current.onPointerDown?.(createPointer(init)));
	};

	const move = (result: Rendered, init?: PointerInit) => {
		act(() => result.current.onPointerMove?.(createPointer(init)));
	};

	// Follows both a release and a cancel.
	const lose = (result: Rendered) => {
		act(() => result.current.onLostPointerCapture?.(createPointer()));
	};

	const getPosition = ({ style }: HTMLElement) => ({
		left: style.left,
		top: style.top,
	});

	it("captures the pointer of a left press on the grip", () => {
		const { result } = renderDrag();

		down(result, { pointerId: 7 });

		expect(setPointerCapture).toHaveBeenCalledExactlyOnceWith(7);
		expect(onDragStart).toHaveBeenCalledOnce();
	});

	it("moves the bar with the pointer from where the grip was pressed", () => {
		const { bar, result } = renderDrag();

		down(result, { clientX: 110, clientY: 70 });
		move(result, { clientX: 210, clientY: 120 });

		expect(getPosition(bar)).toEqual({ left: "200px", top: "100px" });
	});

	it("keeps the bar 8px inside the window", () => {
		const { bar, result } = renderDrag();

		down(result, { clientX: 110, clientY: 70 });
		move(result, { clientX: 0, clientY: 0 });

		expect(getPosition(bar)).toEqual({ left: "8px", top: "8px" });

		move(result, { clientX: 2000, clientY: 2000 });

		expect(getPosition(bar)).toEqual({ left: "692px", top: "546px" });
	});

	it.each([
		["middle", 1],
		["right", 2],
	])("ignores a %s press", (_, button) => {
		const { bar, result } = renderDrag();

		down(result, { button });
		move(result, { clientX: 200, clientY: 200 });

		expect(setPointerCapture).not.toHaveBeenCalled();
		expect(onDragStart).not.toHaveBeenCalled();
		expect(getPosition(bar)).toEqual({ left: "", top: "" });
	});

	it("ignores moves without a press", () => {
		const { bar, result } = renderDrag();

		move(result, { clientX: 200, clientY: 200 });

		expect(getPosition(bar)).toEqual({ left: "", top: "" });
	});

	it("stops moving the bar once the pointer is released", () => {
		const { bar, result } = renderDrag();

		down(result, { clientX: 110, clientY: 70 });
		lose(result);
		move(result, { clientX: 210, clientY: 120 });

		expect(getPosition(bar)).toEqual({ left: "", top: "" });
	});

	it("keeps the focus where it is on a press", () => {
		const { result } = renderDrag();
		const preventDefault = vi.fn();

		act(() =>
			result.current.onMouseDown?.({
				preventDefault,
			} as unknown as MouseEvent<HTMLSpanElement>),
		);

		expect(preventDefault).toHaveBeenCalledOnce();
	});
});
