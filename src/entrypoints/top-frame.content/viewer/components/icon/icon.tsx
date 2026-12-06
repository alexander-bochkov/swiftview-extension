import type { ComponentProps } from "react";
import FlipHorizontal from "./icons/flip-horizontal.svg?react";
import FlipVertical from "./icons/flip-vertical.svg?react";
import Grip from "./icons/grip.svg?react";
import NoSymbol from "./icons/no-symbol.svg?react";
import RotateClockwise from "./icons/rotate-clockwise.svg?react";
import RotateCounterclockwise from "./icons/rotate-counterclockwise.svg?react";
import Spinner from "./icons/spinner.svg?react";
import XMark from "./icons/x-mark.svg?react";

const ICONS = {
	"flip-horizontal": FlipHorizontal,
	"flip-vertical": FlipVertical,
	grip: Grip,
	"no-symbol": NoSymbol,
	"rotate-clockwise": RotateClockwise,
	"rotate-counterclockwise": RotateCounterclockwise,
	spinner: Spinner,
	"x-mark": XMark,
};

export type IconName = keyof typeof ICONS;

type IconProps = ComponentProps<"svg"> & {
	name: IconName;
};

export const Icon = ({ name, ...props }: IconProps) => {
	const Svg = ICONS[name];
	return <Svg {...props} />;
};
