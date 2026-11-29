import { createFrameId } from "./framePresets";
export interface RoundedFrameMotion {
	transparent?: boolean;
	rotation?: "none" | "clockwise" | "counterclockwise";
	duration?: number;
	scale?: number;
}

const bounded = (
	value: unknown,
	fallback: number,
	min: number,
	max: number,
) => {
	const n = Number(value ?? fallback);
	return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

export const normalizeRoundedMotion = (
	value?: RoundedFrameMotion,
): Required<RoundedFrameMotion> => ({
	transparent: value?.transparent === true,
	rotation:
		value?.rotation === "clockwise" || value?.rotation === "counterclockwise"
			? value.rotation
			: "none",
	duration: bounded(value?.duration, 25, 2, 180),
	scale: bounded(value?.scale, 70, 20, 100),
});

/** The original mask and its morph remain intact, including on-slide-change timing.
 * A separate definition handles rotation/cutout; no photo transforms are added. */
export const applyRoundedMotion = (
	root: HTMLElement,
	value?: RoundedFrameMotion,
) => {
	const config = normalizeRoundedMotion(value);
	const slider = root.querySelector<HTMLElement>(".mv-slider");
	const overlay = root.querySelector<HTMLElement>(".mv-frame-overlay");
	const source = root.querySelector<SVGMaskElement>(".mv-frame-defs mask");
	if (
		!source ||
		!slider ||
		!overlay ||
		(!config.transparent && config.rotation === "none")
	)
		return () => {};
	const ns = "http://www.w3.org/2000/svg";
	const node = (tag: string, attrs: Record<string, string>) => {
		const el = document.createElementNS(ns, tag);
		Object.entries(attrs).forEach(([key, val]) => el.setAttribute(key, val));
		return el;
	};
	const id = createFrameId("motion");
	const definition = config.transparent
		? node("clipPath", { id, clipPathUnits: "objectBoundingBox" })
		: node("mask", {
				id,
				maskUnits: "objectBoundingBox",
				maskContentUnits: "objectBoundingBox",
		  });
	if (!config.transparent) {
		(definition as SVGElement).style.maskType = "luminance";
		definition.append(
			node("rect", { x: "0", y: "0", width: "1", height: "1", fill: "white" }),
		);
	}
	const reduce = root.ownerDocument.defaultView!.matchMedia(
		"(prefers-reduced-motion: reduce)",
	);
	const observers: MutationObserver[] = [];
	const values = new Map<SVGAnimateElement, string>();
	const motion: SVGAnimateTransformElement[] = [];
	const morphs: SVGAnimateElement[] = [];
	source
		.querySelectorAll<SVGPathElement>(".mv-frame-clip-path")
		.forEach((path) => {
			const clone = path.cloneNode(true) as SVGPathElement;
			clone.classList.replace("mv-frame-clip-path", "mv-frame-motion-path");
			clone.setAttribute("fill", config.transparent ? "white" : "black");
			const scale = config.rotation === "none" ? 1 : config.scale / 100;
			clone.setAttribute(
				"transform",
				`${
					path.getAttribute("transform") || ""
				} translate(0.5 0.5) scale(${scale}) translate(-0.5 -0.5)`,
			);
			const morph = clone.querySelector<SVGAnimateElement>("animate");
			if (morph) {
				morphs.push(morph);
				values.set(morph, morph.getAttribute("values") || "");
			}
			if (config.rotation !== "none") {
				const rotation = node("animateTransform", {
					attributeName: "transform",
					type: "rotate",
					from: "0 0.5 0.5",
					to: `${config.rotation === "clockwise" ? 360 : -360} 0.5 0.5`,
					dur: `${config.duration}s`,
					repeatCount: "indefinite",
					additive: "sum",
					class: "mv-frame-rotation",
				}) as SVGAnimateTransformElement;
				clone.append(rotation);
				motion.push(rotation);
			}
			definition.append(clone);
			const original = path.querySelector("animate");
			if (original && morph) {
				const observer = new MutationObserver(() => {
					clone.setAttribute("d", path.getAttribute("d") || "");
					for (const attr of ["values", "dur"])
						morph.setAttribute(attr, original.getAttribute(attr) || "");
					values.set(morph, original.getAttribute("values") || "");
					if (reduce.matches)
						morph.setAttribute(
							"values",
							values
								.get(morph)!
								.split(";")
								.map(() => path.getAttribute("d") || "")
								.join(";"),
						);
					if (!reduce.matches) morph.beginElement();
				});
				observer.observe(path, {
					attributes: true,
					subtree: true,
					attributeFilter: ["d", "values", "dur"],
				});
				observers.push(observer);
			}
		});
	source.parentElement!.append(definition);
	const prior = {
		clip: slider.style.clipPath,
		display: overlay.style.display,
		mask: overlay.style.mask,
		webkitMask: overlay.style.webkitMask,
		background: overlay.style.background,
	};
	const originalSvg = overlay.querySelector<SVGSVGElement>(
		".mv-frame-overlay-svg",
	);
	let replacement: Element | undefined;
	if (config.transparent) {
		slider.style.clipPath = `url(#${id})`;
		overlay.style.display = "none";
	} else {
		overlay.style.mask = `url(#${id})`;
		overlay.style.webkitMask = `url(#${id})`;
		const style = root.ownerDocument.defaultView!.getComputedStyle(overlay);
		const color =
			originalSvg?.querySelector("rect")?.getAttribute("fill") ||
			style.backgroundColor;
		if (style.backgroundImage === "none") {
			// SVG-to-SVG masks work in Safari too. Keep the legacy overlay for cleanup.
			if (originalSvg) originalSvg.style.display = "none";
			replacement = node("svg", {
				viewBox: "0 0 1 1",
				preserveAspectRatio: "none",
				"aria-hidden": "true",
				style: "position:absolute;inset:0;width:100%;height:100%",
			});
			replacement.append(
				node("rect", {
					x: "0",
					y: "0",
					width: "1",
					height: "1",
					fill: color,
					mask: `url(#${id})`,
				}),
			);
			overlay.append(replacement);
			overlay.style.mask = "none";
			overlay.style.webkitMask = "none";
			overlay.style.background = "none";
		}
	}
	const syncMotion = () => {
		motion.forEach((a) => {
			a.setAttribute(
				"to",
				`${
					reduce.matches ? 0 : config.rotation === "clockwise" ? 360 : -360
				} 0.5 0.5`,
			);
			a.beginElement();
		});
		morphs.forEach((a) => {
			const original = values.get(a) || "";
			a.setAttribute(
				"values",
				reduce.matches
					? original
							.split(";")
							.map(() => original.split(";")[0])
							.join(";")
					: original,
			);
			if (a.getAttribute("begin") !== "indefinite") a.beginElement();
		});
	};
	syncMotion();
	reduce.addEventListener("change", syncMotion);
	return () => {
		observers.forEach((o) => o.disconnect());
		reduce.removeEventListener("change", syncMotion);
		definition.remove();
		slider.style.clipPath = prior.clip;
		overlay.style.display = prior.display;
		overlay.style.mask = prior.mask;
		overlay.style.webkitMask = prior.webkitMask;
		overlay.style.background = prior.background;
		replacement?.remove();
		if (originalSvg) originalSvg.style.removeProperty("display");
	};
};
