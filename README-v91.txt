v91 — EXHIBITION WORLDVIEW SEARCH

以下の5ファイルを既存サイトのルートへ上書き・追加してください。
- exhibition.html
- exhibition-worldview.css
- exhibition-worldview.js
- album-worldview.js（v90の共通タグデータを更新）
- track-worldview.js（楽曲別テーマタグ、曲順は0始まりの配列）

既存のランダム展示（4つの展示エリア、RESHUFFLE）はそのまま使用。
トップ右下の WORLDVIEW SEARCH および最下部の導線から新しい展示室へ移動します。
代表テーマのジャケット、複数タグAND検索、キーワード検索、アルバム／楽曲切替、アーティスト選択、テーマ内シャッフル、件数表示、ページ内追加表示を追加。
楽曲結果は既存の detail.html?id=...&from=exhibition&track=0#work-tracks の仕様を利用。再生可否・公開日は既存詳細ページが制御します。
ARCHIVEと詳細の共通タグも更新されます。v90のタグデータがブラウザにキャッシュされている場合はCtrl+F5で再読込してください。

タグは現行48作品と歌詞ファイルの曲順に基づく初稿です。Silent Sovereign（トランプ・カジノ）、Proverbia Noctis（ことわざ）、Arcana Amoris（タロット・恋人）の指定を反映。
楽曲タグは編集可能な暫定案です。アルバム・楽曲データ本体、既存のCSS/ランダム展示JS、歌詞、動画、公開日は変更していません。

確認済み：48アルバムID、288曲のタグレコード、主要タグの件数、JS構文。
未確認：実ブラウザでの表示・操作（環境制限）、公開サイトでの反映、実際の動画再生。
