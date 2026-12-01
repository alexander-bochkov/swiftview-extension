import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Overlay } from "./overlay";

type Metadata = Meta<typeof Overlay>;
type Story = StoryObj<Metadata>;

export default {
	component: Overlay,
	title: "Overlay",
} satisfies Metadata;

export const WithActivationButton: Story = {
	render: () => {
		const [isOpen, setIsOpen] = useState(false);

		return (
			<>
				<button onClick={() => setIsOpen(true)} type="button">
					Open Overlay
				</button>
				{isOpen && (
					<Overlay backgroundUrl={null} onClose={() => setIsOpen(false)}>
						{({ onRequestClose }) => (
							<button onClick={onRequestClose} type="button">
								Close Overlay
							</button>
						)}
					</Overlay>
				)}
			</>
		);
	},
};
