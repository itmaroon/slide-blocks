export function frameBackgroundCss(attributes) {
	const { frameBackgroundOpacity = 1 } = attributes;
	const presetSlug = (value) =>
		String(value ?? "").replace(/[^a-zA-Z0-9_-]/g, "");
	const customBackground = attributes.style?.color?.background;
	const customGradient = attributes.style?.color?.gradient;
	const presetBackground = attributes.backgroundColor
		? `var(--wp--preset--color--${presetSlug(attributes.backgroundColor)})`
		: "";
	const presetGradient = attributes.gradient
		? `var(--wp--preset--gradient--${presetSlug(attributes.gradient)})`
		: "";
	const frameBackground =
		customGradient ||
		presetGradient ||
		customBackground ||
		presetBackground ||
		"transparent";
	const backgroundOpacity = Math.min(
		1,
		Math.max(0, Number(frameBackgroundOpacity)),
	);

	return `
 --itmar-fade-frame-background: ${frameBackground};
 --itmar-fade-diagonal-band: ${
		frameBackground === "transparent"
			? "linear-gradient(180deg,#45dfff,#1766bd)"
			: frameBackground
 };
 --itmar-fade-frame-background-opacity: ${backgroundOpacity};
 background:transparent !important;background-color:transparent !important;background-image:none !important;
 `;
}
