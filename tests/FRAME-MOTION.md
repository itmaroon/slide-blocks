# フレーム機能拡張の検証（2026-11-21）

対象：ローカル開発版、WordPress 7.1.5、Slide Blocks 2.1.3の作業ツリー。

実行：wp-contentから `node tools/fade-frame-lab/verify-native.mjs`。共有シナリオは、Block CollectionsのDesign Titleも同時に確認する。結果は `tools/fade-frame-lab/output/native-results.json`、スクリーンショットも同じoutput内。

- 変更前に保存した1・3・5窓を含むHTMLのparse/serializeが一致。
- 新設定の保存HTMLが検証エラーなし。PHPのparse_blocks/serialize_blocks経由でも検証エラーなし。
- 本物の設定パネルで周期を25→30秒へ変更し、下書き保存・再読み込み後の値と検証エラー0を確認。
- 3つの単窓に別写真を配置。SVG切り抜きと回転・形状変形が進行し、写真の向きが変わらない。
- 回転なしの透明切り抜き、背景色のマットを残す回転、5窓のスライド切替時の変形を確認。
- 独自の実験用lab.jsを読み込まずに動作。
- ChromeのPC1440×1000、スマホ相当390×844。横はみ出しなし。
- prefers-reduced-motionで追加した回転と変形を停止。未処理JS例外なし。
- `npm run build` 成功。

型検査（tsc --noEmit）は全体として未合格。従来のsliderTriangleStyleのCSSカスタムプロパティ型（edit/save）、masonry-mvのElement型、slide-mvのCSSProperties型でエラーがある。新規roundedMotion.tsに型エラーは出ていない。対象外の型修正は行っていない。

Safari・Firefox・実機、公開Playground・作品ZIPの往復は未検証。透明切り抜きにclipPathを使用し、単色マットは従来同様SVG内のmaskを使用する。グラデーションマットのSafari制約は従来どおり。

検証は専用の下書き（_itmar_frame_native_demo=1）だけを保存・再初期化する。スクリプト再実行時にはこの検証用下書きが初期化されるため、作品として編集する場合は別のページへコピーする。既存作品・パターン・公開Bundleを変更しない。短命ログインの認証情報はメモリー内のみで保持し、終了時にそのセッションだけ破棄する。
