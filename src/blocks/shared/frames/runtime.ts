import { applyDiagonalFrame } from "./diagonalFrame";
import { applyRoundedMotion } from "./roundedMotion";
import {
	SLIDER_FRAME_ANIMATION_DURATION,
	createFrameId,
	getSliderFrameStyle,
	getRoundedFrameMorphValues,
	getRoundedFramePath,
	getRoundedFrameStepValues,
	getRoundedWindowTransforms,
	ROUNDED_FRAME_MORPH_DURATION,
	ROUNDED_FRAME_STEP_DURATION,
	type FrameAnimationMode,
	type FrameType,
	type RoundedWindowLayout,
} from "./framePresets";

/** Plugin-private frame engine. A slider reports its image index; it owns no frame geometry. */
export function mountFrame(
	root: HTMLElement,
	attributes: any = {},
	{ editor = false } = {},
) {
	const noop = {
		change: (_index: number) => {},
		play: () => {},
		destroy: () => {},
	};
	if (!root || !attributes.frameType || attributes.frameType === "none")
		return noop;
	const $ = jQuery,
		$block = $(root),
		$frameElement = $block.children(".mv-frame").first();
	if (!$frameElement.length) return noop;
	const win = root.ownerDocument.defaultView!;
	const reduced = win.matchMedia("(prefers-reduced-motion: reduce)");
	const frame_settings = {
		animationMode: attributes.frameAnimationMode ?? "continuous",
		animationDelay: attributes.frameAnimationDelay ?? 250,
		morphDuration: attributes.frameMorphDuration ?? 1600,
		windowLayout: attributes.frameWindowLayout ?? "single",
		roundedFrame: attributes.roundedFrame,
	};
	const frameType = ($frameElement.attr("data-frame-type") ||
		"none") as FrameType;
	const frameAnimationMode = (frame_settings.animationMode ||
		"continuous") as FrameAnimationMode;
	const frameAnimationDelay = Number(frame_settings.animationDelay ?? 250);
	const frameMorphDuration = Number(
		frame_settings.morphDuration ?? ROUNDED_FRAME_STEP_DURATION,
	);
	const frameWindowLayout = (frame_settings.windowLayout ||
		"single") as RoundedWindowLayout;
	const roundedWindowTransforms = getRoundedWindowTransforms(frameWindowLayout);
	const frameMaskId = editor
		? $block.find(".mv-frame-defs mask").first().attr("id")!
		: createFrameId("mask");
	let frameMaskElement = $block.find(".mv-frame-defs mask").first().get(0) as
		| SVGMaskElement
		| undefined;

	if (!editor && frameMaskElement) frameMaskElement.id = frameMaskId;

	// 古い保存データにもSVGマスクを適用できるよう、不足時は補完する。
	if (frameType === "rounded" && !frameMaskElement) {
		const svgNamespace = "http://www.w3.org/2000/svg";
		const svgElement = document.createElementNS(svgNamespace, "svg");
		const defsElement = document.createElementNS(svgNamespace, "defs");
		frameMaskElement = document.createElementNS(svgNamespace, "mask");

		svgElement.setAttribute("class", "mv-frame-defs");
		svgElement.setAttribute("width", "0");
		svgElement.setAttribute("height", "0");
		svgElement.setAttribute("aria-hidden", "true");
		frameMaskElement.setAttribute("id", frameMaskId);
		frameMaskElement.setAttribute("maskUnits", "objectBoundingBox");
		frameMaskElement.setAttribute("maskContentUnits", "objectBoundingBox");
		frameMaskElement.style.maskType = "luminance";
		defsElement.append(frameMaskElement);
		svgElement.append(defsElement);
		$frameElement.before(svgElement);
	}

	const framePathElements: SVGPathElement[] = [];
	const frameMorphElements: (SVGElement & {
		beginElement?: () => void;
	})[] = [];
	if (frameType === "rounded" && frameMaskElement && !editor) {
		const svgNamespace = "http://www.w3.org/2000/svg";
		frameMaskElement.setAttribute("id", frameMaskId);
		frameMaskElement.setAttribute("maskUnits", "objectBoundingBox");
		frameMaskElement.setAttribute("maskContentUnits", "objectBoundingBox");
		frameMaskElement.style.maskType = "luminance";
		frameMaskElement.replaceChildren();
		const maskBackground = document.createElementNS(svgNamespace, "rect");
		maskBackground.setAttribute("x", "0");
		maskBackground.setAttribute("y", "0");
		maskBackground.setAttribute("width", "1");
		maskBackground.setAttribute("height", "1");
		maskBackground.setAttribute("fill", "white");
		frameMaskElement.append(maskBackground);

		roundedWindowTransforms.forEach((transform, windowIndex) => {
			const pathElement = document.createElementNS(svgNamespace, "path");
			const morphElement = document.createElementNS(
				svgNamespace,
				"animate",
			) as SVGElement & { beginElement?: () => void };

			pathElement.setAttribute("class", "mv-frame-clip-path");
			pathElement.setAttribute("d", getRoundedFramePath(windowIndex));
			pathElement.setAttribute("fill", "black");
			if (transform) pathElement.setAttribute("transform", transform);

			morphElement.setAttribute("class", "mv-frame-morph");
			morphElement.setAttribute("attributeName", "d");
			morphElement.setAttribute("attributeType", "XML");
			morphElement.setAttribute("calcMode", "spline");
			if (frameAnimationMode === "continuous") {
				morphElement.setAttribute("begin", "0s");
				morphElement.setAttribute("dur", `${ROUNDED_FRAME_MORPH_DURATION}ms`);
				morphElement.setAttribute("repeatCount", "indefinite");
				morphElement.setAttribute(
					"values",
					getRoundedFrameMorphValues(windowIndex),
				);
				morphElement.setAttribute("keyTimes", "0;0.25;0.5;0.75;1");
				morphElement.setAttribute(
					"keySplines",
					"0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1",
				);
			} else {
				morphElement.setAttribute("begin", "indefinite");
				morphElement.setAttribute("dur", `${frameMorphDuration}ms`);
				morphElement.setAttribute("repeatCount", "1");
				morphElement.setAttribute("fill", "freeze");
				morphElement.setAttribute(
					"values",
					getRoundedFrameStepValues(0, windowIndex),
				);
				morphElement.setAttribute("keyTimes", "0;1");
				morphElement.setAttribute("keySplines", "0.42 0 0.58 1");
			}

			pathElement.append(morphElement);
			frameMaskElement?.append(pathElement);
			framePathElements.push(pathElement);
			frameMorphElements.push(morphElement);
		});
	}

	if (editor && frameMaskElement) {
		framePathElements.push(
			...frameMaskElement.querySelectorAll<SVGPathElement>(
				".mv-frame-clip-path",
			),
		);
		frameMorphElements.push(
			...frameMaskElement.querySelectorAll<SVGElement>(".mv-frame-morph"),
		);
	}

	if (frameType === "rounded" && !editor) {
		let overlayElement = $frameElement
			.find(".mv-frame-overlay")
			.first()
			.get(0) as HTMLDivElement | undefined;
		if (!overlayElement) {
			overlayElement = document.createElement("div");
			overlayElement.className = "mv-frame-overlay";
			$frameElement.append(overlayElement);
		}
		overlayElement.style.setProperty("-webkit-mask", `url(#${frameMaskId})`);
		overlayElement.style.setProperty("mask", `url(#${frameMaskId})`);

		// Safari（iPhone を含む）は、HTML 要素から、SVG の <mask> を参照するマスクに対応していない。
		// 単色の枠は、SVG の中の図形に、マスクをかける形に置き換える（SVG の要素へのマスクは、Safari でも効く）。
		// グラデーションの枠は、この方法で再現できないので、従来のままにする。
		const overlayStyle = window.getComputedStyle(overlayElement);
		if (
			overlayStyle.backgroundImage === "none" &&
			!overlayElement.querySelector(".mv-frame-overlay-svg")
		) {
			const svgNamespace = "http://www.w3.org/2000/svg";
			const overlaySvg = document.createElementNS(svgNamespace, "svg");
			overlaySvg.setAttribute("class", "mv-frame-overlay-svg");
			overlaySvg.setAttribute("viewBox", "0 0 1 1");
			overlaySvg.setAttribute("preserveAspectRatio", "none");
			overlaySvg.setAttribute("aria-hidden", "true");
			overlaySvg.style.cssText =
				"position:absolute;inset:0;width:100%;height:100%;display:block;";
			const overlayRect = document.createElementNS(svgNamespace, "rect");
			overlayRect.setAttribute("x", "0");
			overlayRect.setAttribute("y", "0");
			overlayRect.setAttribute("width", "1");
			overlayRect.setAttribute("height", "1");
			overlayRect.setAttribute("fill", overlayStyle.backgroundColor);
			overlayRect.setAttribute("mask", `url(#${frameMaskId})`);
			overlaySvg.append(overlayRect);
			overlayElement.append(overlaySvg);
			overlayElement.style.setProperty("-webkit-mask", "none");
			overlayElement.style.setProperty("mask", "none");
			overlayElement.style.setProperty("background", "none");
		}
	}

	// A previously initialized DOM may be mounted again after Swiper recreation.
	const existingOverlay = $frameElement
		.find(".mv-frame-overlay-svg")
		.first()
		.get(0);
	existingOverlay
		?.querySelector("rect")
		?.setAttribute("mask", `url(#${frameMaskId})`);
	const stopRounded =
		frameType === "rounded"
			? applyRoundedMotion(root, frame_settings.roundedFrame)
			: () => {};

	let frameMorphTimer: number | null = null;
	let sliderAnimationTimer: number | null = null;
	const sliderBandElement = $frameElement
		.find(".mv-slider-band")
		.first()
		.get(0) as HTMLDivElement | undefined;
	const sliderElement = $frameElement.find(".mv-slider").first().get(0) as
		| HTMLElement
		| undefined;
	if (sliderBandElement && sliderElement) {
		const sliderFrameStyle = getSliderFrameStyle(
			Number(sliderBandElement.dataset.frameTopOffset ?? 0),
			Number(sliderBandElement.dataset.frameBottomOffset ?? 0),
			Number(sliderBandElement.dataset.frameAngle ?? 37.5),
		);
		Object.entries(sliderFrameStyle).forEach(([property, value]) => {
			sliderElement.style.setProperty(property, value);
		});
	}
	const triggerSliderFrame = () => {
		if (frameType !== "slider" || !sliderBandElement || reduced.matches) return;
		const sliderAnimationDelay =
			Number.parseFloat(sliderBandElement.style.animationDelay) || 0;

		if (sliderAnimationTimer !== null) {
			window.clearTimeout(sliderAnimationTimer);
		}
		sliderBandElement.style.animationDelay = `${sliderAnimationDelay}ms`;
		sliderBandElement.classList.remove("is-slide-start");
		void sliderBandElement.offsetWidth;
		sliderBandElement.classList.add("is-slide-start");
		sliderAnimationTimer = window.setTimeout(() => {
			sliderAnimationTimer = null;
		}, SLIDER_FRAME_ANIMATION_DURATION + sliderAnimationDelay);
	};

	const triggerRoundedFrameMorph = (index: number) => {
		if (
			frameType !== "rounded" ||
			frameAnimationMode !== "onChange" ||
			reduced.matches
		) {
			return;
		}
		if (frameMorphTimer !== null) window.clearTimeout(frameMorphTimer);

		frameMorphTimer = window.setTimeout(() => {
			framePathElements.forEach((pathElement, windowIndex) => {
				pathElement.setAttribute("d", getRoundedFramePath(index + windowIndex));
				const morphElement = frameMorphElements[windowIndex];
				morphElement.setAttribute(
					"values",
					getRoundedFrameStepValues(index, windowIndex),
				);
				morphElement.beginElement?.();
			});
			frameMorphTimer = null;
		}, frameAnimationDelay);
	};

	const diagonal =
		frameType === "diagonal"
			? applyDiagonalFrame(root, attributes.diagonalFrame, !editor)
			: undefined;
	const savedValues = new Map(
		frameMorphElements.map((a) => [a, a.getAttribute("values") || ""]),
	);
	const syncReduced = () => {
		if (reduced.matches) {
			if (frameMorphTimer !== null) win.clearTimeout(frameMorphTimer);
			sliderBandElement?.classList.remove("is-slide-start");
		}
		frameMorphElements.forEach((a) => {
			const values = savedValues.get(a)!;
			a.setAttribute(
				"values",
				reduced.matches
					? values
							.split(";")
							.map(() => values.split(";")[0])
							.join(";")
					: values,
			);
			if (frameAnimationMode === "continuous") a.beginElement?.();
		});
	};
	syncReduced();
	reduced.addEventListener("change", syncReduced);
	let destroyed = false;
	return {
		change: (index: number) => {
			if (destroyed) return;
			triggerRoundedFrameMorph(index);
			triggerSliderFrame();
		},
		play: () => {
			if (destroyed) return;
			if (diagonal) diagonal.play();
			else {
				triggerSliderFrame();
				triggerRoundedFrameMorph(0);
			}
		},
		destroy: () => {
			if (destroyed) return;
			destroyed = true;
			if (frameMorphTimer !== null) win.clearTimeout(frameMorphTimer);
			if (sliderAnimationTimer !== null) win.clearTimeout(sliderAnimationTimer);
			reduced.removeEventListener("change", syncReduced);
			diagonal?.destroy();
			stopRounded();
			sliderBandElement?.classList.remove("is-slide-start");
			frameMorphElements.forEach((a) => {
				if (a.isConnected) a.setAttribute("values", savedValues.get(a)!);
			});
		},
	};
}
