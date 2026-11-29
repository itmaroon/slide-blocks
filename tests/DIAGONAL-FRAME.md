# 斜め角丸枠（2026-11-25）

対象：ローカルWordPress 7.1.5、Slide Blocks 2.1.3の開発ツリー。FadeMVのアセット版0.3.0。プラグイン全体の公開バージョンは変更しない。

## 実装

frameTypeにdiagonalを追加し、任意のdiagonalFrameオブジェクトにangle/radius/reveal/delay/durationを保存する。旧ブロックには新しい既定属性を挿入しない。写真・帯を含むmv-frameに、描画サイズから計算した角丸平行四辺形のCSS pathクリップを適用する。写真のtransformは変更しない。正負の傾き、0度、角丸0、小領域への制限に対応。独自の写真素材や外部サイトのSVGには依存しない。

登場はWeb Animations APIで帯の通過→写真の表示を行い、最初のIntersectionObserver通知で一度再生。終了後は追加アニメーションを解除する。エディターとフロントで同じ処理を使用し、再生ボタン・設定変更時のキャンセル・アンマウントの後始末とprefers-reduced-motionに対応する。帯は背景色・グラデーションと不透明度の既存設定を使う。

旧枠のモバイル自由寸法にデスクトップ値を渡す従来のCSS出力は今回は変更しない。新枠のみモバイルの自由幅・高さを使用する。

## 検証

wp-contentからnode tools/fade-frame-lab/verify-diagonal.mjsを実行。Chrome 1440×1000／390×844で次を確認し、全項目合格。未処理JS例外0。

- 旧legacy-blocks.htmlのparse/serialize一致・無効ブロック0（Slider、丸みのある枠、複数窓を含む）。
- 保存済みテンプレート／パーツ41件の解析で無効ブロック0、検証前後の保存本文ハッシュ一致。
- 新枠2個（正・負の傾き、登場オン／オフ）の保存HTMLが有効。
- 実際のインスペクターで傾き25→30、角丸18→24へ変更。個別プレビュー時にもう一方が再生されない。
- 下書き保存・再読み込み後も設定値を保持、検証エラー0。
- フロントの透明な切り抜き、角丸パス、写真のtransformなし、演出終了後の帯の非表示・写真の全表示。
- PC360×340、スマホ260×280にサイズ追従し、パスも再計算。横方向のはみ出しなし。
- 動きを減らす設定では帯の追加アニメーション0、写真が最初から表示される。

一時下書き6898と検証セッションは終了処理で削除済み。検証途中の6896/6897も終了処理で削除。既存の固定ページ・パターン・公開Bundleは変更しない。

結果：tools/fade-frame-lab/output/diagonal-results.json。画像：diagonal-desktop.png、diagonal-mobile.png。

npm run build成功。型検査に新規diagonalFrame.tsのエラーなし。プラグイン全体には従来のfade-mvのCSSカスタムプロパティ型（sliderTriangleStyle）、masonry/slideの対象外エラーが残る。Safari／Firefox実機は未検証。


## 実パターンでのリサイズ追従（2026-11-25）

ユーザー指示による「斜めスライドMV」6900の構成調整で、画面サイズ変更時に旧フレーム用transition-durationがclip-pathの座標を補間する問題を確認。diagonal枠のみtransition-property:noneとし、ResizeObserverが計算した新しいパスを即時適用する。アセット版0.3.1。旧枠には適用しない。

verify-slanted-pattern.mjsでPC→スマホ切替後、全6窓のtransition-property:noneと正常表示を確認。編集画面17ブロックに無効0、保存済みテンプレート41件も無効0。PC1440×1000／スマホ390×844、横はみ出しなし、テロップ・reduced-motionとも正常、未処理例外0。新パターンはユーザー指定により更新し、他のテンプレートや公開Bundleは変更していない。npm run build成功。
