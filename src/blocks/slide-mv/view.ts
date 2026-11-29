import { mountFrame } from "../shared/frames/runtime";
import {
	slideBlockSwiperInit,
	styleDataApply,
} from "itmar-block-packages/front";
import { createSlideStyleCss } from "./StyleSlide";
import "swiper/swiper-bundle.css";
import {
	bindCubeMediaReady,
	bindCubeZoomEvents,
	updateCubeSize,
} from "./cubeSize";
import type { CubeSwiperInstance } from "./cubeSize";

type SwiperElement = HTMLElement & { swiper?: CubeSwiperInstance };
// index: 表示するスライドの番号。
// animate: true のとき、ブロックの「切り替えの速さ」で動かす（省略時は即座に切り替える）。
// linked: true のとき、スワイプや自動再生を止め、外部（スクロール連動など）の要求だけで切り替える。
type SlideRequestDetail = {
	index: number;
	animate?: boolean;
	linked?: boolean;
};

const framedSwipers = new Map<CubeSwiperInstance, () => void>();
const bindFrames = (instance: CubeSwiperInstance) => {
	if (framedSwipers.has(instance)) return;
	const root = instance.el.closest<HTMLElement>(".wp-block-itmar-slide-mv");
	if (!root) return;
	let attributes;
	try {
		attributes = JSON.parse(root.dataset.attributes || "{}");
	} catch {
		return;
	}
	const controller = mountFrame(root, attributes);
	const change = () =>
		controller.change((instance as any).realIndex ?? instance.activeIndex);
	instance.on("slideChangeTransitionStart", change);
	const destroyFrame = () => {
		controller.destroy();
		(instance as any).off?.("slideChangeTransitionStart", change);
		framedSwipers.delete(instance);
	};
	framedSwipers.set(instance, destroyFrame);
	instance.on("beforeDestroy", destroyFrame);
	change();
};
const scheduledSwipers = new WeakSet<SwiperElement>();
const sizeObservers = new WeakMap<SwiperElement, ResizeObserver>();
const pendingSlideRequests = new WeakMap<SwiperElement, SlideRequestDetail>();
const cubeSizeEventsInstalled = new WeakSet<CubeSwiperInstance>();

const getSlideStyleRoot = (element: Element): Element => {
	const parent = element.parentElement;
	if (parent?.classList.contains("itmar-slide-mv-style-root")) {
		return parent;
	}

	// 旧保存形式でも現在の共通スタイル用ラッパーと同じ階層にそろえる。
	const styleRoot = element.ownerDocument.createElement("div");
	styleRoot.className = "itmar-slide-mv-style-root";
	element.before(styleRoot);
	styleRoot.append(element);
	return styleRoot;
};

styleDataApply(createSlideStyleCss, ".wp-block-itmar-slide-mv", {
	getTarget: getSlideStyleRoot,
	classPrefix: "itmar-slide-style-",
	observe: true,
});

const bindCubeSizeEvents = (cubeInstance: CubeSwiperInstance): void => {
	if (
		cubeInstance.destroyed ||
		cubeInstance.params.effect !== "cube" ||
		cubeSizeEventsInstalled.has(cubeInstance)
	) {
		return;
	}

	cubeSizeEventsInstalled.add(cubeInstance);

	const syncCubeSizeOnResize = () => {
		if (cubeInstance.animating) return;
		window.requestAnimationFrame(() => updateCubeSize(cubeInstance));
	};

	bindCubeMediaReady(cubeInstance);
	bindCubeZoomEvents(cubeInstance);
	cubeInstance.on("resize", syncCubeSizeOnResize);
	cubeInstance.on("slideChange", () => updateCubeSize(cubeInstance));
	syncCubeSizeOnResize();
};

const prefersReducedMotion = (): boolean =>
	window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

//指定のスライドへ移動する。animate が true なら、ブロックの切り替えの速さで動かす
const slideToRequested = (
	instance: CubeSwiperInstance,
	request: SlideRequestDetail,
): void => {
	if (request.linked) {
		//スクロール連動の背景としてのスライダーは、利用者が直接めくれないようにする
		instance.allowTouchMove = false;
		instance.autoplay?.stop?.();
	}

	const speed =
		request.animate && !prefersReducedMotion()
			? Number(instance.params.speed) || 0
			: 0;

	if (instance.params.loop && typeof instance.slideToLoop === "function") {
		instance.slideToLoop(request.index, speed, false);
	} else {
		instance.slideTo(request.index, speed, false);
	}
};

const moveToPendingSlide = (
	swiperElement: SwiperElement,
	instance: CubeSwiperInstance,
): void => {
	const request = pendingSlideRequests.get(swiperElement);
	if (request === undefined) return;

	pendingSlideRequests.delete(swiperElement);

	instance.update();
	slideToRequested(instance, request);
};

const waitForPositiveWidth = (swiperElement: SwiperElement): void => {
	if (sizeObservers.has(swiperElement)) return;

	const observer = new ResizeObserver(() => {
		if (!swiperElement.isConnected) {
			observer.disconnect();
			sizeObservers.delete(swiperElement);
			return;
		}

		if (swiperElement.clientWidth <= 0) return;

		observer.disconnect();
		sizeObservers.delete(swiperElement);
		initSwiperWhenReady(swiperElement);
	});

	sizeObservers.set(swiperElement, observer);
	observer.observe(swiperElement);
};

const initSwiperWhenReady = (swiperElement: SwiperElement) => {
	if (scheduledSwipers.has(swiperElement)) return;
	scheduledSwipers.add(swiperElement);

	window.setTimeout(() => {
		window.requestAnimationFrame(() => {
			window.requestAnimationFrame(() => {
				scheduledSwipers.delete(swiperElement);

				if (!swiperElement.isConnected) return;

				if (swiperElement.closest(".template_unit")) return;

				if (swiperElement.clientWidth <= 0) {
					waitForPositiveWidth(swiperElement);
					return;
				}

				let instance = swiperElement.swiper;
				if (!instance || instance.destroyed) {
					slideBlockSwiperInit(swiperElement);
					instance = swiperElement.swiper;
				}

				if (!instance || instance.destroyed) return;

				bindCubeSizeEvents(instance);
				bindFrames(instance);
				moveToPendingSlide(swiperElement, instance);
			});
		});
	}, 0);
};

const scanSwipers = (root: ParentNode): void => {
	if (
		root instanceof HTMLElement &&
		root.matches(".wp-block-itmar-slide-mv .swiper")
	) {
		initSwiperWhenReady(root as SwiperElement);
	}

	root
		.querySelectorAll<SwiperElement>(".wp-block-itmar-slide-mv .swiper")
		.forEach((swiperElement) => {
			initSwiperWhenReady(swiperElement);
		});
};

document.addEventListener("itmar:slide-mv-request", (event) => {
	const customEvent = event as CustomEvent<SlideRequestDetail>;
	const swiperElement = customEvent.target;
	const requestedIndex = Number(customEvent.detail?.index);

	if (
		!(swiperElement instanceof HTMLElement) ||
		!swiperElement.matches(".wp-block-itmar-slide-mv .swiper") ||
		!Number.isFinite(requestedIndex)
	) {
		return;
	}

	const request: SlideRequestDetail = {
		index: requestedIndex,
		animate: Boolean(customEvent.detail?.animate),
		linked: Boolean(customEvent.detail?.linked),
	};

	//すでに初期化済みなら、待たずにすぐ切り替える（スクロール連動で連続して要求されるため）
	const readyInstance = (swiperElement as SwiperElement).swiper;
	if (readyInstance && !readyInstance.destroyed) {
		slideToRequested(readyInstance, request);
		return;
	}

	pendingSlideRequests.set(swiperElement as SwiperElement, request);
	initSwiperWhenReady(swiperElement as SwiperElement);
});

jQuery(function () {
	// 最初から存在するSwiperを初期化する。
	scanSwipers(document);

	// query-blocksなどが後から追加するSwiperもslide-blocks側で検出する。
	const observer = new MutationObserver((mutations) => {
		// Query results may remove DOM without destroying their Swiper explicitly.
		framedSwipers.forEach((destroy, instance) => {
			if (!instance.el.isConnected) destroy();
		});
		mutations.forEach((mutation) => {
			mutation.addedNodes.forEach((node) => {
				if (!(node instanceof HTMLElement)) return;
				scanSwipers(node);
			});
		});
	});

	observer.observe(document.body, {
		childList: true,
		subtree: true,
	});
});
