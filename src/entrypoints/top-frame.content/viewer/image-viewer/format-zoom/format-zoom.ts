const formatter = new Intl.NumberFormat(browser.i18n.getUILanguage(), {
	maximumFractionDigits: 0,
	style: "percent",
});

// At least 1%, so a very large image doesn't show as 0%.
export const formatZoom = (scale: number): string =>
	formatter.format(Math.max(0.01, scale));
