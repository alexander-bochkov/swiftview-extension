import { useEffect, useState } from "react";
import type { Size } from "@/shared/types";

const getViewportSize = (): Size => ({
	height: window.innerHeight,
	width: window.innerWidth,
});

export const useViewportSize = (): Size => {
	const [size, setSize] = useState(getViewportSize);

	useEffect(() => {
		const controller = new AbortController();

		window.addEventListener("resize", () => setSize(getViewportSize()), {
			signal: controller.signal,
		});

		return () => controller.abort();
	}, []);

	return size;
};
