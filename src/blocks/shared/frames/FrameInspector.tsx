import { __ } from "@wordpress/i18n";
import {
	PanelBody,
	RadioControl,
	RangeControl,
	ToggleControl,
	Button,
} from "@wordpress/components";
import { normalizeDiagonalFrame, type DiagonalFrame } from "./diagonalFrame";
import { normalizeRoundedMotion } from "./roundedMotion";
import {
	ROUNDED_FRAME_STEP_DURATION,
	type FrameAnimationMode,
	type FrameType,
	type RoundedWindowLayout,
} from "./framePresets";

export function FrameInspector({ attributes, setAttributes, onPreview }) {
	const frameType: FrameType = attributes.frameType ?? "none";
	const diagonal = normalizeDiagonalFrame(attributes.diagonalFrame);
	const setDiagonal = (patch: DiagonalFrame) =>
		setAttributes({ diagonalFrame: { ...diagonal, ...patch } });
	const roundedMotion = normalizeRoundedMotion(attributes.roundedFrame);
	const setRoundedMotion = (patch) =>
		setAttributes({ roundedFrame: { ...roundedMotion, ...patch } });
	const frameAnimationMode: FrameAnimationMode =
		attributes.frameAnimationMode ?? "continuous";
	const frameAnimationDelay = Number(attributes.frameAnimationDelay ?? 250);
	const frameMorphDuration = Number(
		attributes.frameMorphDuration ?? ROUNDED_FRAME_STEP_DURATION,
	);
	const frameWindowLayout: RoundedWindowLayout =
		attributes.frameWindowLayout ?? "single";
	const sliderFrameTopOffset = attributes.sliderFrameTopOffset ?? 0;
	const sliderFrameBottomOffset = attributes.sliderFrameBottomOffset ?? 0;
	const sliderBandAngle = attributes.sliderBandAngle ?? 37.5;
	const sliderTriangleAngle = attributes.sliderTriangleAngle ?? 197;
	const sliderBandVerticalOffset = attributes.sliderBandVerticalOffset ?? 0;
	const sliderTriangleVerticalOffset =
		attributes.sliderTriangleVerticalOffset ?? 0;
	const sliderAnimationDelay = attributes.sliderAnimationDelay ?? 0;

	return (
		<PanelBody title={__("Frame Settings", "slide-blocks")} initialOpen={false}>
			<div className="itmar_link_type">
				<RadioControl
					selected={(attributes.frameType ?? "none") as FrameType}
					options={[
						{ label: __("None", "slide-blocks"), value: "none" },
						{ label: __("Slider", "slide-blocks"), value: "slider" },
						{ label: __("Rounded", "slide-blocks"), value: "rounded" },
						{ label: "斜め角丸", value: "diagonal" },
					]}
					onChange={(value) => setAttributes({ frameType: value as FrameType })}
				/>
			</div>

			<RangeControl
				label={__("Background Opacity", "slide-blocks")}
				value={attributes.frameBackgroundOpacity ?? 1}
				min={0}
				max={1}
				step={0.05}
				onChange={(value) => setAttributes({ frameBackgroundOpacity: value })}
				withInputField={true}
			/>

			{frameType === "diagonal" && (
				<>
					<p>
						枠の外は透明です。位置と大きさは親のDesign
						Groupで設定し、画像は正立したまま表示します。
					</p>
					<RangeControl
						label="傾き（度）"
						help="0で長方形、正の値で右上がり、負の値で逆向きになります。細い枠では形を保つため傾きを制限します。"
						value={diagonal.angle}
						min={-40}
						max={40}
						onChange={(angle) => setDiagonal({ angle })}
					/>
					<RangeControl
						label="角丸（px）"
						value={diagonal.radius}
						min={0}
						max={100}
						onChange={(radius) => setDiagonal({ radius })}
					/>
					<ToggleControl
						label="帯が通過して写真が現れる"
						checked={diagonal.reveal}
						onChange={(reveal) => setDiagonal({ reveal })}
					/>
					{diagonal.reveal && (
						<>
							<p>
								最初に表示領域へ入ったときに一度だけ再生します。帯の色はブロックの背景色・グラデーションで指定します。未指定時は青系です。
							</p>
							<RangeControl
								label="開始待ち時間（ms）"
								value={diagonal.delay}
								min={0}
								max={10000}
								step={50}
								onChange={(delay) => setDiagonal({ delay })}
							/>
							<RangeControl
								label="登場演出の所要時間（ms）"
								value={diagonal.duration}
								min={300}
								max={5000}
								step={50}
								onChange={(duration) => setDiagonal({ duration })}
							/>
							<Button variant="secondary" onClick={() => onPreview?.()}>
								登場演出をプレビュー
							</Button>
						</>
					)}
				</>
			)}
			{frameType === "slider" && (
				<>
                    <ToggleControl label="左下の三角形を表示" checked={attributes.sliderTriangleVisible !== false} onChange={sliderTriangleVisible=>setAttributes({sliderTriangleVisible})}/>
					<RangeControl
						label={__("Upper Line Offset (%)", "slide-blocks")}
						value={sliderFrameTopOffset}
						onChange={(value) =>
							setAttributes({ sliderFrameTopOffset: value ?? 0 })
						}
						min={-15}
						max={20}
						step={1}
					/>
					<RangeControl
						label={__("Lower Line Offset (%)", "slide-blocks")}
						value={sliderFrameBottomOffset}
						onChange={(value) =>
							setAttributes({ sliderFrameBottomOffset: value ?? 0 })
						}
						min={-20}
						max={20}
						step={1}
					/>
					<RangeControl
						label={__("Slider Bar Vertical Offset (%)", "slide-blocks")}
						value={sliderBandVerticalOffset}
						onChange={(value) =>
							setAttributes({ sliderBandVerticalOffset: value ?? 0 })
						}
						min={-20}
						max={20}
						step={1}
					/>
					<RangeControl
						label={__("Bottom-left Triangle Offset (%)", "slide-blocks")}
						value={sliderTriangleVerticalOffset}
						onChange={(value) =>
							setAttributes({ sliderTriangleVerticalOffset: value ?? 0 })
						}
						min={-20}
						max={20}
						step={1}
					/>
					<RangeControl
						label={__("Slider / Clip Angle", "slide-blocks")}
						value={sliderBandAngle}
						onChange={(value) =>
							setAttributes({ sliderBandAngle: value ?? 37.5 })
						}
						min={20}
						max={55}
						step={0.5}
					/>
					<RangeControl
						label={__("Bottom-left Triangle Angle (deg)", "slide-blocks")}
						value={sliderTriangleAngle}
						onChange={(value) =>
							setAttributes({ sliderTriangleAngle: value ?? 197 })
						}
						min={150}
						max={240}
						step={1}
					/>
					<RangeControl
						label={__("Slider Delay (ms)", "slide-blocks")}
						value={sliderAnimationDelay}
						onChange={(value) =>
							setAttributes({ sliderAnimationDelay: value ?? 0 })
						}
						min={0}
						max={2000}
						step={50}
					/>
				</>
			)}
			{frameType === "rounded" && (
				<>
					<ToggleControl
						label={__("Transparent cutout", "slide-blocks")}
						checked={roundedMotion.transparent}
						onChange={(transparent) => setRoundedMotion({ transparent })}
						help={__(
							"Cut out the photo so overlapping frames and the background remain visible.",
							"slide-blocks",
						)}
					/>
					<RadioControl
						label={__("Frame rotation", "slide-blocks")}
						selected={roundedMotion.rotation}
						options={[
							{ label: __("None", "slide-blocks"), value: "none" },
							{ label: __("Clockwise", "slide-blocks"), value: "clockwise" },
							{
								label: __("Counterclockwise", "slide-blocks"),
								value: "counterclockwise",
							},
						]}
						onChange={(rotation) => setRoundedMotion({ rotation })}
					/>
					{roundedMotion.rotation !== "none" && (
						<>
							<RangeControl
								label={__("Rotation period (seconds)", "slide-blocks")}
								value={roundedMotion.duration}
								min={2}
								max={180}
								onChange={(duration) => setRoundedMotion({ duration })}
							/>
							<RangeControl
								label={__("Rotating frame size (%)", "slide-blocks")}
								value={roundedMotion.scale}
								min={20}
								max={100}
								onChange={(scale) => setRoundedMotion({ scale })}
								help={__(
									"70% keeps the rotating corners inside the photo area. Larger values may crop the frame.",
									"slide-blocks",
								)}
							/>
						</>
					)}
					<div className="itmar_link_type">
						<RadioControl
							label={__("Window Layout", "slide-blocks")}
							selected={frameWindowLayout}
							options={[
								{ label: __("Single", "slide-blocks"), value: "single" },
								{ label: __("3 Windows", "slide-blocks"), value: "triple" },
								{
									label: __("5 Windows", "slide-blocks"),
									value: "quintuple",
								},
							]}
							onChange={(value) =>
								setAttributes({
									frameWindowLayout: value as RoundedWindowLayout,
								})
							}
						/>
						<RadioControl
							label={__("Frame Animation", "slide-blocks")}
							selected={frameAnimationMode}
							options={[
								{
									label: __("Continuous", "slide-blocks"),
									value: "continuous",
								},
								{
									label: __("On Image Change", "slide-blocks"),
									value: "onChange",
								},
							]}
							onChange={(value) =>
								setAttributes({
									frameAnimationMode: value as FrameAnimationMode,
								})
							}
						/>
					</div>
					{frameAnimationMode === "onChange" && (
						<>
							<div className="itmar_link_type">
								<RangeControl
									label={__("Animation Delay", "slide-blocks")}
									value={frameAnimationDelay}
									min={0}
									max={2000}
									step={100}
									onChange={(value) =>
										setAttributes({ frameAnimationDelay: value })
									}
									withInputField={true}
								/>
							</div>
							<div className="itmar_link_type">
								<RangeControl
									label={__("Morph Duration", "slide-blocks")}
									value={frameMorphDuration}
									min={500}
									max={4000}
									step={100}
									onChange={(value) =>
										setAttributes({ frameMorphDuration: value })
									}
									withInputField={true}
								/>
							</div>
						</>
					)}
				</>
			)}
		</PanelBody>
	);
}
