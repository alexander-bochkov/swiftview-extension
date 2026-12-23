import type { ContentScriptContext } from "wxt/utils/content-script-context";
import { onMessage } from "@/shared/messaging";
import { Viewer } from "./viewer";
import { ViewerHost } from "./viewer-host";

export const main = (ctx: ContentScriptContext): void => {
	const viewerHost = new ViewerHost(ctx, Viewer);

	onMessage("OPEN_VIEWER", ({ data: viewerData }) => {
		if (viewerHost.isOpen) {
			alert(i18n.t("alert_dialog.already_open"));
			return false;
		}

		viewerHost.open(viewerData);
		return true;
	});
};
