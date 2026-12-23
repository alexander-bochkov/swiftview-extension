import { main } from "./main";

export default defineContentScript({
	cssInjectionMode: "ui",
	main,
	matchAboutBlank: true,
	matches: ["<all_urls>"],
	matchOriginAsFallback: true,
	runAt: "document_start",
});
