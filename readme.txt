=== Slide Blocks ===
Contributors:      itmaroon
Tags:              block, swiper, vegas, slider ,carousel
Requires at least: 6.4
Tested up to:      7.1
Stable tag:        2.2.0
License:           GPL-2.0-or-later
License URI:       https://www.gnu.org/licenses/gpl-2.0.html
Requires PHP: 8.1.22

This block allows you to control slide plugins and customize the slider.

== Related Links ==

* [Github](https://github.com/itmaroon/slide-blocks)
* [source code](https://github.com/itmaroon/slide-blocks/tree/master)
* [block-class-package:GitHub](https://github.com/itmaroon/block-class-package)  
* [block-class-package:Packagist](https://packagist.org/packages/itmar/block-class-package) 
* [itmar-block-packages:npm](https://www.npmjs.com/package/itmar-block-packages)  
* [itmar-block-packages:GitHub](https://github.com/itmaroon/itmar-block-packages)

== Description ==

An overview of the features is below.
- Operate the slider plugins VEGAS2 and SWIPER using the block interface and provide blocks to display on the website.
- Two blocks are bundled: `Fade MainView` which operates and displays VEGAS2 settings and `Slide MainView` which operates and displays SWIPER settings.
- `Fade MainView` selects multiple images from the WordPress media library and displays them one by one. At that time, settings can be made by operating blocks to produce a variety of VEGAS2 effects.
- `Slide MainView` is set to `Design Grorp` of [BLOCK COLLECTIONS plugin](https://ja.wordpress.org/plugins/block-collections/) as the SWIPER slide. Therefore, not only images, but also content such as text and tables can be displayed as SWIPER slides with a variety of effects.

== Installation ==

1. From the WP admin panel, click “Plugins” -> “Add new”.
2. In the browser input box, type “Slide Blocks”.
3. Select the “Slide Blocks” plugin and click “Install”.
4. Activate the plugin.

OR…

1. Download the plugin from this page.
2. Save the .zip file to a location on your computer.
3. Open the WP admin panel, and click “Plugins” -> “Add new”.
4. Click “upload”.. then browse to the .zip file downloaded from this page.
5. Click “Install”.. and then “Activate plugin”.


== Frequently Asked Questions ==



== Screenshots ==
1. Fade slide of Vegas2 created with Fade MainView
2. A Swiper thumbnail-linked slide created with Slide MainView
3. A cube-shaped slide by Swiper created with Slide MainView
4. Swiper cover flow slide created with Slide MainView
5. Static image settings for Masonry View
6. Dynamic image settings for Masonry View
7. Enlarged image of Masonry View

== Changelog ==
= 2.2.0 =
- Added: Fade MainView supports floating rounded frames and diagonal slider frames, including configurable frame motion and multiple independently placed blocks.
- Added: Slide MainView supports the same frame styles while retaining its Swiper slide effects and parallax settings.
- Improved: Fade MainView and Slide MainView share frame controls, markup, styles and animation logic within the plugin.
- Added: a setting to hide the decorative slider triangle while preserving the appearance of existing blocks by default.
- Fixed: Slide MainView autoplay in the editor, including initialization and cleanup when settings change.
- Improved: editor frame previews and Japanese translations.

= 2.1.3 =
- Improved: rebuilt with the latest shared packages (itmar-block-packages 3.4.0). No configuration changes are required.
- Improved: the block selection for a custom field also offers the Core Video block.

= 2.1.2 =
- Fixed: the rounded frame of Fade MV was not cut out on Safari (iPhone), which showed the whole image covered by the frame color. A single-color frame is now drawn as an SVG shape, which Safari renders. Gradient frames are unchanged.

= 2.1.1 =
- Fixed: opening a template or template part in the Site Editor no longer marks it as changed. Fade MV, Masonry MV and Slide MV wrote their own attributes on load (shadow colors, menu flags, block style) now write only when the value really changes, and a transparent background is no longer saved as the shadow base color.

= 2.1.0 =
- Rebuilt Fade MV, Masonry MV and Slide MV with the latest shared packages; colors read the `--itmar-*` role variables.
- Updated the Japanese translation.

= 2.0.3 =
- Colors now read the `--itmar-*` slots provided by Block Collections, with theme-independent fallbacks.
- View scripts import from `itmar-block-packages/front`, so the block editor bundle is no longer served to visitors.
- Reduced the size of the bundled placeholder images used by Masonry MV.

= 2.0.2 =
- Composer component fixed.

= 2.0.1 =
- Converted JavaScript to TypeScript.
- I moved away from styled-components and switched to `useElementStyleObject` from my own custom npm component.

= 1.3.0 =
-  A new block has been added, the Masonry block, which has the function of placing images in a Masonry block.

= 1.2.1 =
-  Change the DOM element that sets the size of slide-mv to the root element

= 1.2.0 =
- Regarding the method of loading composer components, a mechanism has been introduced that does not conflict with other plugins. Accordingly, the composer components have been updated.
- Operation check with WordPress 6.8  

= 1.1.1 =
- Added the ability to change the size of navigation buttons.
- Adjust the slide interval option for Cover Flow effect.

= 1.1.0 =
- Fixed a bug in class name assignment to make core/image an extended block when it became an inner block.
- A function has been added that allows only one itmar/pickup-posts block to be placed in the inner block directly below.
- Fixed an issue where size settings did not reflect free size in mobile mode.
- Fixed a bug that caused an error when setting the thumbnail slider due to a malfunction of the initial value setting.

= 1.0.0 =
* Release

== Upgrade Notice ==
= 2.2.0 =
Adds shared floating and diagonal frame styles to Fade MainView and Slide MainView, and fixes editor autoplay. Existing frame settings remain supported. Check slider appearance on desktop and mobile after updating.

= 2.1.3 =
Rebuilt with the latest shared packages. No configuration changes are required.

= 2.1.2 =
Fixes the Fade MV rounded frame on Safari (iPhone). No configuration changes are required.

= 2.1.1 =
Fixes the Site Editor showing "changes to review" just from opening a template. No configuration changes are required.

= 2.1.0 =
Rebuilt with the latest shared packages; colors follow the active theme. No configuration changes are required.

== Arbitrary section ==
1. Style settings that may require responsive support can be set separately for desktop mode (displayed on devices with a width of 768px or more) and mobile mode (displayed on devices with a width of 767px or less). To tell which setting is set, when you switch the display mode in the block editor or site editor, "(Desktop)" and "(Mobile)" will be displayed in the side menu display.
Please note that responsiveness for tablet display is not supported.
2. This plugin depends on the [BLOCK COLLECTIONS plugin](https://ja.wordpress.org/plugins/block-collections/). This plugin requires installation and activation in order to use it.
3. Regarding the display of text, etc., settings are made using WordPress's internationalization function, so it is possible to display text in multiple national languages. Currently, English and Japanese notation is possible.
4. The Fade MainVeiw block uses VEGAS2. Regarding licenses, etc., please follow the following terms of use.
[Vegas – Backgrounds and Slideshows](https://github.com/jaysalvat/vegas)
As of April 29, 2024, this plugin has been downloaded and used v.2.5.4.
5. The Slide MainView block uses SWIPER. Terms and conditions are listed on the next page.
[Swiper](https://github.com/nolimits4web/swiper)
As of May 22, 2024, this plugin has been downloaded and is using v.11.1.3.
6. PHP class management is now done using Composer.  
[GitHub](https://github.com/itmaroon/block-class-package)  
[Packagist](https://packagist.org/packages/itmar/block-class-package)
As of May 22, 2024, this plugin has been downloaded and is using v.1.1.1. 
7. I decided to make functions and components common to other plugins into npm packages, and install and use them from npm.  
[npm](https://www.npmjs.com/package/itmar-block-packages)  
[GitHub](https://github.com/itmaroon/itmar-block-packages)

