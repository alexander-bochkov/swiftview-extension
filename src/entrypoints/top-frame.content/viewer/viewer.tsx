import type { ViewerProps } from "../types";
import { LoadError, Loader, Overlay, Toolbar } from "./components";
import { ImageViewer } from "./image-viewer";
import { useMediaProbe } from "./use-media-probe";
import { VideoViewer } from "./video-viewer";
import styles from "./viewer.module.css";

export const Viewer = ({ backgroundUrl, candidates, onClose }: ViewerProps) => {
	const probe = useMediaProbe(candidates);

	return (
		<Overlay
			backgroundUrl={probe.status === "failed" ? null : backgroundUrl}
			className={styles.viewer}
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
						<VideoViewer onClose={onRequestClose} video={probe.element} />
					);
				}

				return (
					<>
						<Toolbar onClose={onRequestClose} />
						{probe.status === "loading" ? <Loader /> : <LoadError />}
					</>
				);
			}}
		</Overlay>
	);
};
