import { main } from "./main";

export default defineContentScript({
	allFrames: true,
	main,
	matchAboutBlank: true,
	matches: ["<all_urls>"],
	matchOriginAsFallback: true,
	runAt: "document_start",
});
