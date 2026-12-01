import { useEffect, useState } from "react";

type ViewportSize = Readonly<{
	height: number;
	width: number;
}>;

const getViewportSize = (): ViewportSize => ({
	height: window.innerHeight,
	width: window.innerWidth,
});

export const useViewportSize = (): ViewportSize => {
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
