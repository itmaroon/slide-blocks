# プラグイン内共通フレーム

Fade MVとSlide MVが使う内部モジュール。npmパッケージや別プラグインの導入は不要。

- `framePresets.ts`：形状、帯の座標、アニメーション定数、保存属性の並び、実行時ID。
- `FrameMarkup.tsx`：SVG定義、帯・三角形・丸枠、Slide MVの固定ビューポート。Fade MVの保存HTMLも同じ部品を使う。
- `FrameInspector.tsx`：両ブロック共通の設定パネル。
- `runtime.ts`：`mountFrame(root, attributes, {editor})`。戻り値の`change(index)`をVegasのwalk／SwiperのslideChangeTransitionStartから呼ぶ。`play()`は手動プレビュー、`destroy()`はタイマー・監視・追加した演出の終了処理。
- `diagonalFrame.ts`：サイズに追従する角丸平行四辺形と、一度だけの登場演出。
- `roundedMotion.ts`：写真を回転させずに、丸枠の切り抜きと回転を制御する。
- `frameStyle.ts`／`_frames.scss`：背景色・グラデーション・不透明度と、PC／モバイル共通の枠スタイル。

フレームの内側の`.mv-slider`に、Vegasの画像またはSwiper全体を置く。Swiperの各スライド内にはフレームを置かない。ナビゲーション等はビューポートの外側に残す。枠はスライド移動のtransformに巻き込まれない。

Slide MVの新属性には既定値を登録しない。未設定の旧ブロックは旧HTMLをそのまま保存し、フレーム使用時だけ追加のビューポートを書き出す。Fade MVの既存SVG／保存形式は維持する。旧パスの3ファイルは互換用の再エクスポートのみ。

SVGのIDは実行時に発行し、エディターと各viewバンドル、複数ブロック間で共有しない。動きを減らす設定では追加した帯・変形・回転・登場演出を止める。Swiper本来の再生設定とは独立。
