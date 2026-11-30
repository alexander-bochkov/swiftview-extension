import { defineExtensionMessaging } from "@webext-core/messaging";
import type { Nullable, ViewerData } from "./types";

type ProtocolMap = {
	OPEN_VIEWER: (data: ViewerData) => boolean;
	PAUSE_MEDIA: () => void;
	PREPARE_VIEWER_DATA: (srcUrl: string) => Nullable<ViewerData>;
};

export const { onMessage, sendMessage } =
	defineExtensionMessaging<ProtocolMap>();
