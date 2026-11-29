# Slide MVの共通フレーム（2026-11-28）

対象：ローカルWordPress 7.1.5、Slide Blocks 2.1.3開発ツリー。Slide MVのブロックアセット版0.2.0。公式配布版や公開済みBundleは更新していない。

## 実装

`src/blocks/shared/frames/`に、形状・設定パネル・SVGと装飾の描画部品・アニメーション制御・背景指定・SCSSを集約。Fade MVはVegasのwalk、Slide MVはSwiperのslideChangeTransitionStartから共通コントローラーへ画像番号を渡す。npm依存の追加はない。

Slide MVはSwiper全体を固定フレームの内側へ置き、ナビゲーション等を外側に残す。写真のスライドや視差移動でフレーム自体は動かない。従来のフレームなしSlide MVには新属性の既定値や保存ラッパーを追加しない。新設定は固定順で末尾へ保存する。Fade MVの既存の保存SVG・HTMLは同じ部品から出力して互換性を保つ。

実行時SVG IDはバンドル間でも衝突しないよう発行し、randomUUIDがないHTTP環境にもフォールバックを用意。Swiper破棄・DOM削除で枠のタイマー・監視・追加描画を解除。エディターの「なし」への切り替えにも終了処理を用意する。Reactが管理するSVGの子要素は実行処理で作り直さない。

## 実施結果

`node tools/fade-frame-lab/verify-slide-frames.mjs`：11項目すべて合格、未処理JS例外0件。

1. 旧保存HTMLのparse／serialize一致、既存テンプレートの検証、新設定の保存検証。
2. 実インスペクターで丸枠→斜め角丸→なし→Sliderを切り替え、編集を継続できる。
3. Slider角度を実UIから40→42度へ変更、保存・再読み込みで保持。全ブロック検証エラー0。
4. Slider、透明な回転丸枠、3窓、画像切替時の変形、斜め角丸、従来の枠なしを同時表示。
5. スライド切替途中のフレーム矩形が不変、Swiperラッパーと視差対象のtransformが変化。帯の開始も確認。
6. 画像切替時に丸枠の変形パスが更新される。
7. 複数のSlide MVとFade MVを同居させ、SVGマスクのIDが重複しない。
8. 1440×1000で800×460、390×844で340×300へ追従。横はみ出しなし。
9. DOMへ後から挿入した枠付きSlide MVが初期化され、DOM削除後に追加した回転SVGが解除される。
10. 動きを減らす設定で回転角0、帯の開始なし、斜め角丸の登場を省略して画像表示。
11. 検証前後で既存テンプレートのハッシュ不変。

一時ページと、その検証専用ログインセッションは終了時に削除。画像は既存の検証資材を使用し、メディアライブラリーへ追加していない。斜め角丸は表示領域へ入るまで登場を待つため、スクロールせず取得した全ページ画像では空白になる箇所がある。

`node tools/fade-frame-lab/verify-no-code.mjs`：既存19項目合格、エラー0。Floating Framesの保存・円周文字・PC／モバイル・持ち帰り形式等の回帰確認。元パターン6842のハッシュ不変、一時ページ6960と専用セッション削除。

`node tools/fade-frame-lab/verify-template-validation.mjs`：保存済みテンプレート／パーツ41件の読み込みと再保存形式の変換でエラー0。main-viewを実エディターで読み込み、Design Title 12件を含めエラー0。元データのハッシュ不変。

`npm run build --prefix plugins/slide-blocks`成功。対象変更のdiffチェック成功（CRLFを行末として扱う）。TypeScript全体チェックには既存のmasonry-mv/view.tsおよびslide-mv/StyleSlide.tsxの2件が残る。新規共通モジュールの型エラーはない。実表示の確認環境はWindowsのChromeで、Safari／Firefoxは未実施。

出力：`tools/fade-frame-lab/output/slide-frames-results.json`、`slide-frame-compatibility.json`、`slide-frames-desktop.png`、`slide-frames-mobile.png`。テンプレートと従来回帰の結果は同フォルダーの`template-validation-results.json`、`no-code-results.json`。
