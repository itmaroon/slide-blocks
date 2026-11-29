import {
	getSliderBandStyle,
	getRoundedFrameMorphValues,
	getRoundedFramePath,
	getRoundedFrameStepValues,
	getRoundedWindowTransforms,
	ROUNDED_FRAME_MORPH_DURATION,
	ROUNDED_FRAME_STEP_DURATION,
	type FrameAnimationMode,
	type RoundedWindowLayout,
} from "./framePresets";

export const frameSettings = (attributes) => ({
	animationMode: attributes.frameAnimationMode ?? "continuous",
	animationDelay: attributes.frameAnimationDelay ?? 250,
	morphDuration: attributes.frameMorphDuration ?? ROUNDED_FRAME_STEP_DURATION,
	windowLayout: attributes.frameWindowLayout ?? "single",
	...(attributes.roundedFrame !== undefined
		? { roundedFrame: attributes.roundedFrame }
		: {}),
});
export function FrameDefinitions({
	attributes,
	maskId = "itmar-fade-rounded-mask",
}) {
	const frameAnimationMode: FrameAnimationMode =
		attributes.frameAnimationMode ?? "continuous";
	const frameMorphDuration = Number(
		attributes.frameMorphDuration ?? ROUNDED_FRAME_STEP_DURATION,
	);
	const frameWindowLayout: RoundedWindowLayout =
		attributes.frameWindowLayout ?? "single";
	const roundedWindowTransforms = getRoundedWindowTransforms(frameWindowLayout);

	return (
		<svg
			className="mv-frame-defs"
			width="0"
			height="0"
			aria-hidden="true"
			focusable="false"
		>
			<defs>
				<mask
					id={maskId}
					maskUnits="objectBoundingBox"
					maskContentUnits="objectBoundingBox"
					style={{ maskType: "luminance" }}
				>
					<rect x="0" y="0" width="1" height="1" fill="white" />
					{roundedWindowTransforms.map((transform, windowIndex) => (
						<path
							key={`${frameWindowLayout}-${windowIndex}`}
							className="mv-frame-clip-path"
							transform={transform || undefined}
							fill="black"
							d={getRoundedFramePath(windowIndex)}
						>
							<animate
								className="mv-frame-morph"
								attributeName="d"
								attributeType="XML"
								begin={
									frameAnimationMode === "continuous" ? "0s" : "indefinite"
								}
								dur={`${
									frameAnimationMode === "continuous"
										? ROUNDED_FRAME_MORPH_DURATION
										: frameMorphDuration
								}ms`}
								repeatCount={
									frameAnimationMode === "continuous" ? "indefinite" : "1"
								}
								fill={frameAnimationMode === "continuous" ? "remove" : "freeze"}
								values={
									frameAnimationMode === "continuous"
										? getRoundedFrameMorphValues(windowIndex)
										: getRoundedFrameStepValues(0, windowIndex)
								}
								calcMode="spline"
								keyTimes={
									frameAnimationMode === "continuous"
										? "0;0.25;0.5;0.75;1"
										: "0;1"
								}
								keySplines={
									frameAnimationMode === "continuous"
										? "0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"
										: "0.42 0 0.58 1"
								}
							/>
						</path>
					))}
				</mask>
			</defs>
		</svg>
	);
}
export function FrameDecorations({
	attributes,
	maskId = "itmar-fade-rounded-mask",
}) {
	const frameType = attributes.frameType ?? "none";
	const sliderBandStyle = {
		animationDelay: `${attributes.sliderAnimationDelay ?? 0}ms`,
		...getSliderBandStyle(
			attributes.sliderBandVerticalOffset ?? 0,
			attributes.sliderBandAngle ?? 37.5,
		),
	};
	const sliderTriangleStyle = {
		"--itmar-slider-triangle-vertical-offset": `${
			attributes.sliderTriangleVerticalOffset ?? 0
		}%`,
		"--itmar-slider-triangle-angle": `${
			attributes.sliderTriangleAngle ?? 197
		}deg`,
	} as Record<string, string>;

	return (
		<>
			{frameType === "diagonal" && (
				<div className="mv-diagonal-band" aria-hidden="true" />
			)}
			{frameType === "slider" && (
				<>
					<div
						className="mv-slider-band"
						data-frame-top-offset={attributes.sliderFrameTopOffset ?? 0}
						data-frame-bottom-offset={attributes.sliderFrameBottomOffset ?? 0}
						data-frame-angle={attributes.sliderBandAngle ?? 37.5}
						style={sliderBandStyle}
					/>
					{attributes.sliderTriangleVisible !== false && (
						<div className="mv-slider-triangle" style={sliderTriangleStyle} />
					)}
				</>
			)}
			{frameType === "rounded" && (
				<div
					className="mv-frame-overlay"
					style={{
						WebkitMask: `url(#${maskId})`,
						mask: `url(#${maskId})`,
					}}
				/>
			)}
		</>
	);
}
export function FrameViewport({ attributes, maskId, children }) {
	return (
		<>
			<FrameDefinitions attributes={attributes} maskId={maskId} />
			<div
				className="mv-frame"
				data-frame-type={attributes.frameType ?? "none"}
				data-frame-settings={JSON.stringify(frameSettings(attributes))}
			>
				<div className="mv-slider">{children}</div>
				<FrameDecorations attributes={attributes} maskId={maskId} />
			</div>
		</>
	);
}
