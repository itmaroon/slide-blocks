import { useBlockProps } from "@wordpress/block-editor";
import metadata from "./block.json";
import {
	FrameDefinitions,
	FrameDecorations,
	frameSettings as getFrameSettings,
} from "../shared/frames/FrameMarkup";
const removeStyledComponentClasses = (className = "") => {
	const classes = String(className).split(/\s+/).filter(Boolean);

	return classes
		.filter((classValue, index) => {
			if (/^sc-[a-zA-Z0-9]+$/.test(classValue)) return false;
			if (index > 0 && /^sc-[a-zA-Z0-9]+$/.test(classes[index - 1])) {
				return false;
			}
			return true;
		})
		.join(" ");
};

export const createSave = (canonical = true) =>
	function save({ attributes }) {
		const { default_val, mobile_val, slide_settings } = attributes;
		const frameType = attributes.frameType ?? "none";
		const frameSettings = getFrameSettings(attributes);
		const className = removeStyledComponentClasses(attributes.className);

		const blockProps = useBlockProps.save({
			className,
			// Editor effects can append shadow_result after style. Schema order is stable
			// when WordPress parses a saved block, so always write that order too.
			"data-attributes": JSON.stringify(
				!canonical
					? attributes
					: Object.fromEntries(
							[
								...Object.keys(metadata.attributes),
								...Object.keys(attributes).filter(
									(key) => !(key in metadata.attributes),
								),
							]
								.filter((key) => attributes[key] !== undefined)
								.map((key) => [key, attributes[key]]),
					  ),
			),
		});

		return (
			<div {...blockProps}>
				<FrameDefinitions attributes={attributes} />
				<div
					id="mv-slider-area"
					className="mv-frame"
					data-frame-type={frameType}
					data-frame-settings={JSON.stringify(frameSettings)}
				>
					<div
						id="mv-slider"
						className="mv-slider"
						data-default-media={JSON.stringify(default_val.media)}
						data-mobile-media={JSON.stringify(mobile_val.media)}
						data-slide-settings={JSON.stringify(slide_settings)}
					/>
					<FrameDecorations attributes={attributes} />
				</div>
			</div>
		);
	};

export default createSave();
export const legacySave = createSave(false);
