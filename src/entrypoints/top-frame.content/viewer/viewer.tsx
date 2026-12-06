import type { ViewerProps } from "../types";
import { FloatingToolbar, LoadError, Loader, Overlay } from "./components";
import { ImageViewer } from "./image-viewer";
import { useMediaProbe } from "./use-media-probe";
import { VideoViewer } from "./video-viewer";
import styles from "./viewer.module.css";

export const Viewer = ({ candidates, coverUrl, onClose }: ViewerProps) => {
	const probe = useMediaProbe(candidates);

	return (
		<Overlay
			className={styles.viewer}
			coverUrl={probe.status === "failed" ? null : coverUrl}
			onClose={onClose}
		>
			{({ containerRef, onRequestClose }) => {
				if (probe.status === "loaded") {
					return probe.element instanceof HTMLImageElement ? (
						<ImageViewer
							containerRef={containerRef}
							image={probe.element}
							onClose={onRequestClose}
						/>
					) : (
						<VideoViewer
							containerRef={containerRef}
							onClose={onRequestClose}
							video={probe.element}
						/>
					);
				}

				return (
					<>
						<FloatingToolbar
							containerRef={containerRef}
							onExit={onRequestClose}
						/>
						{probe.status === "loading" ? <Loader /> : <LoadError />}
					</>
				);
			}}
		</Overlay>
	);
};
