/** Independent, transparent rounded parallelogram. Geometry follows the rendered box. */
export interface DiagonalFrame {
	angle?: number;
	radius?: number;
	reveal?: boolean;
	delay?: number;
	duration?: number;
}
const bounded = (
	value: unknown,
	fallback: number,
	min: number,
	max: number,
) => {
	const n = Number(value ?? fallback);
	return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
};
export const normalizeDiagonalFrame = (
	value?: DiagonalFrame,
): Required<DiagonalFrame> => ({
	angle: bounded(value?.angle, 25, -40, 40),
	radius: bounded(value?.radius, 18, 0, 100),
	reveal: value?.reveal !== false,
	delay: bounded(value?.delay, 0, 0, 10000),
	duration: bounded(value?.duration, 1400, 300, 5000),
});
/** Corner cut distances are bounded by adjacent edges, including very narrow boxes. */
export const diagonalPath = (
	width: number,
	height: number,
	angle: number,
	radius: number,
) => {
	if (width <= 0 || height <= 0) return "";
	const shift = Math.min(
		width * 0.75,
		height * Math.abs(Math.tan((angle * Math.PI) / 180)),
	);
	const points =
		angle >= 0
			? [
					[shift, 0],
					[width, 0],
					[width - shift, height],
					[0, height],
			  ]
			: [
					[0, 0],
					[width - shift, 0],
					[width, height],
					[shift, height],
			  ];
	const corners = points.map((p, i) => {
		const prev = points[(i + 3) % 4],
			next = points[(i + 1) % 4];
		const a = Math.hypot(prev[0] - p[0], prev[1] - p[1]);
		const b = Math.hypot(next[0] - p[0], next[1] - p[1]);
		const r = Math.min(radius, a / 2, b / 2);
		return {
			p,
			start: [
				p[0] + ((prev[0] - p[0]) * r) / a,
				p[1] + ((prev[1] - p[1]) * r) / a,
			],
			end: [
				p[0] + ((next[0] - p[0]) * r) / b,
				p[1] + ((next[1] - p[1]) * r) / b,
			],
		};
	});
	const xy = (p: number[]) => p.map((v) => Number(v.toFixed(3))).join(" ");
	return (
		`M ${xy(corners[0].start)} ` +
		corners.map((c) => `L ${xy(c.start)} Q ${xy(c.p)} ${xy(c.end)}`).join(" ") +
		" Z"
	);
};
export const applyDiagonalFrame = (
	root: HTMLElement,
	value?: DiagonalFrame,
	observe = false,
) => {
	const cfg = normalizeDiagonalFrame(value);
	const frame = root.querySelector<HTMLElement>(
		'.mv-frame[data-frame-type="diagonal"]',
	);
	const slider = frame?.querySelector<HTMLElement>(":scope > .mv-slider");
	const band = frame?.querySelector<HTMLElement>(":scope > .mv-diagonal-band");
	if (!frame || !slider || !band) return { play: () => {}, destroy: () => {} };
	const win = root.ownerDocument.defaultView!;
	const reduced = win.matchMedia("(prefers-reduced-motion: reduce)");
	const oldClip = frame.style.clipPath;
	const oldSliderClip = slider.style.clipPath;
	let animations: Animation[] = [],
		revision = 0;
	const stop = () => {
		revision++;
		animations.forEach((a) => a.cancel());
		animations = [];
		slider.style.clipPath = oldSliderClip;
	};
	const play = () => {
		stop();
		if (!cfg.reveal || reduced.matches) {
			frame.dataset.diagonalPhase = "complete";
			return;
		}
		const current = revision;
		const opacity = bounded(
			win
				.getComputedStyle(root)
				.getPropertyValue("--itmar-fade-frame-background-opacity")
				.trim() || undefined,
			1,
			0,
			1,
		);
		frame.dataset.diagonalPhase = "playing";
		slider.style.clipPath = "inset(0 0 100% 0)";
		const accent = band.animate(
			[
				{ clipPath: "inset(0 0 100% 0)", opacity, offset: 0 },
				{ clipPath: "inset(0 0 0 0)", opacity, offset: 0.45 },
				{ clipPath: "inset(100% 0 0 0)", opacity, offset: 1 },
			],
			{
				duration: cfg.duration,
				delay: cfg.delay,
				fill: "both",
				easing: "cubic-bezier(.77,0,.175,1)",
			},
		);
		const image = slider.animate(
			[{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }],
			{
				duration: cfg.duration * 0.45,
				delay: cfg.delay + cfg.duration * 0.55,
				fill: "both",
				easing: "cubic-bezier(.77,0,.175,1)",
			},
		);
		animations = [accent, image];
		Promise.all(animations.map((a) => a.finished))
			.then(() => {
				if (current !== revision) return;
				stop();
				frame.dataset.diagonalPhase = "complete";
			})
			.catch(() => {
				/* Cancellation during editing or replay is expected. */
			});
	};
	const update = (width: number, height: number) => {
		const path = diagonalPath(width, height, cfg.angle, cfg.radius);
		if (path) frame.style.clipPath = `path("${path}")`;
	};
	update(frame.clientWidth, frame.clientHeight);
	const resize = new ResizeObserver((entries) => {
		const { width, height } = entries[0].contentRect;
		update(width, height);
	});
	resize.observe(frame);
	let visibility: IntersectionObserver | undefined;
	if (observe && cfg.reveal && !reduced.matches) {
		slider.style.clipPath = "inset(0 0 100% 0)";
		visibility = new IntersectionObserver((entries) => {
			if (entries.some((e) => e.isIntersecting)) {
				visibility?.disconnect();
				play();
			}
		});
		visibility.observe(frame);
	} else play();
	const motionChange = () => {
		if (reduced.matches) {
			visibility?.disconnect();
			stop();
			frame.dataset.diagonalPhase = "complete";
		}
	};
	reduced.addEventListener("change", motionChange);
	return {
		play,
		destroy: () => {
			stop();
			resize.disconnect();
			visibility?.disconnect();
			reduced.removeEventListener("change", motionChange);
			frame.style.clipPath = oldClip;
			delete frame.dataset.diagonalPhase;
		},
	};
};
