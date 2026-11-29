# Slide MV エディター自動再生（2026-11-28）

エディターには自動再生ON/OFF・間隔の設定UIがあるが、SwiperにAutoplayモジュールもautoplayオプションも渡していなかった。`src/blocks/slide-mv/edit.tsx`で有効時だけモジュールを登録し、指定のdelayとdisableOnInteraction:false、stopOnLastSlide:falseを渡す。設定が0なら0のまま渡す。

初期化effectの終了時には、そのeffectが生成したSwiperインスタンスを破棄する。後続の設定変更やブロック削除で自動再生タイマーを残さない。保存HTML・属性スキーマ・フロント初期化コードは変更していない。

`node tools/fade-frame-lab/verify-editor-autoplay.mjs`：7項目合格、未処理JS例外0。

- 実パターン6973のエディターで、現在の設定2000msのまま画像番号0→1→2へ自動移動。
- 一時下書きで間隔を1000ms・速度300msに変更し、複数回の自動移動を確認。
- OFFで移動が止まり、以前のインスタンスがdestroyedになる。
- 間隔0でも自動再生を初期化できる。
- ブロック削除で実際のインスタンスがdestroyedになる。
- フロントの自動再生も有効。
- 元パターンのハッシュ不変。一時下書きと専用ログインセッションを削除。

エディター初期化中は属性の同期でインスタンスが置き換わる場合があるため、検証では初期のインスタンスにイベントを固定せず、現在のインスタンスの画像番号を時系列で確認する。

`npm run build --prefix plugins/slide-blocks`成功。結果は`tools/fade-frame-lab/output/editor-autoplay-results.json`。元パターンはユーザーが間隔を変更済みで、今回の作業では内容を保存・上書きしていない。
