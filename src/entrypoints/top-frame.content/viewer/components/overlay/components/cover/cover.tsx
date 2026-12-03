import clsx from "clsx/lite";
import { useState } from "react";
import styles from "./cover.module.css";

type CoverProps = {
	url: string;
};

export const Cover = ({ url }: CoverProps) => {
	const [isLoaded, setIsLoaded] = useState(false);

	return (
		<div className={clsx(styles.cover, isLoaded && styles.loaded)}>
			<img
				alt=""
				onLoad={({ currentTarget }) => {
					currentTarget.decode().then(
						() => setIsLoaded(true),
						() => {},
					);
				}}
				src={url}
			/>
		</div>
	);
};
