import { onMessage } from "@/shared/messaging";
import { Viewer } from "./viewer";
import { ViewerHost } from "./viewer-host";

export default defineContentScript({
	cssInjectionMode: "ui",
	main(ctx) {
		const viewerHost = new ViewerHost(ctx, Viewer);

		onMessage("OPEN_VIEWER", ({ data: viewerData }) => {
			if (viewerHost.isOpen) {
				alert(i18n.t("alert_dialog.already_open"));
				return false;
			}

			viewerHost.open(viewerData);
			return true;
		});
	},
	matchAboutBlank: true,
	matches: ["<all_urls>"],
	matchOriginAsFallback: true,
	runAt: "document_start",
});
