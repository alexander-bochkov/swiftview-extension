import clsx from "clsx/lite";
import { useState } from "react";
import styles from "./background.module.css";

type BackgroundProps = {
	url: string;
};

export const Background = ({ url }: BackgroundProps) => {
	const [isLoaded, setIsLoaded] = useState(false);

	return (
		<div className={clsx(styles.background, isLoaded && styles.loaded)}>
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
