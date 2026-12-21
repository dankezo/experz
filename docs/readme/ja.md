[![Experz · 専門家の仕事の進め方を学ぶ実践ガイド](../media/experz.png)](https://dankezo.github.io/experz/ja/)

<p align="center"><a href="../../README.md">English</a> · <a href="vi.md">Tiếng Việt</a> · <a href="zh.md">中文</a> · <a href="fr.md">Français</a> · <a href="ru.md">Русский</a> · <a href="es.md">Español</a> · <a href="fil.md">Filipino</a> · <a href="th.md">ไทย</a> · <strong>日本語</strong> · <a href="ko.md">한국어</a></p>

# Experz

**課題から探す。専門家の取り組み方を知る。出典を確かめる。**

Experz は、技術・金融・ビジネス・医療分野の講演や記事、実践的な手法を集めた独立運営のウィキです。読者は講演の見たい場面に直接移動できます。AI エージェントも、同じ情報の根拠をバージョン付きの小さなファイルから取得できます。

[ウィキを見る](https://dankezo.github.io/experz/ja/) · [▶ 32秒の紹介動画 · EN](https://dankezo.github.io/experz/media/) · [最新の投稿](https://dankezo.github.io/experz/ja/#news) · [エージェント向けガイド](https://dankezo.github.io/experz/llms.txt) · [出典の調査状況](../../research/video-backlog.md)

## 実際の課題で試す

| 疑問 | 最初の一歩 |
| --- | --- |
| モデルが特定の 2 クラスをよく取り違えるのはなぜ？ | [学習前にサンプルを抽出](https://dankezo.github.io/experz/ja/#lesson/inspect-training-data)し、ラベルとデータの内容が一致しているか確認します。 |
| 決まった手順のテストでは、どんな UI のバグを見落とす？ | [Lauren Tan のインタビューを 36:08 から再生](https://dankezo.github.io/experz/ja/#original/tan-palmer-factory/2168)し、検索欄でプロパティベーステストを試します。 |
| GPU をもう 1 台追加する価値はある？ | [待ち時間を変えて](https://dankezo.github.io/experz/ja/#read/musk-tomorrowx-training)、1 秒あたりの画像処理枚数と 1 枚あたりの処理コストを比べます。 |

プロフィールでは、レッスンや投稿、キャリアの転機、イベントをたどれます。**エージェント用にコピー** を選ぶと、出典とその背景をまとめて共有できます。埋め込み動画の再生が制限されている場合は、動画ページのリンクから配信元に移動してください。

## 手法を 1 件だけ取得する

[マニフェスト](https://dankezo.github.io/experz/manifest.json)を確認し、[言語別インデックス](https://dankezo.github.io/experz/index/en/search.json)を検索して、[必要な手法のファイル](https://dankezo.github.io/experz/techniques/inspect-training-data.json)を取得します。使う前にバージョン、原典、適用上の制約を確認してください。

ローカルでビルドした後、リポジトリのルートで次のコマンドを実行します。

```sh
python tools/experz.py search "inspect training data" --lang en
python tools/experz.py get inspect-training-data --lang en
python tools/experz.py study --id tan-judges
```

動画を調べるときは、まず[人物別の文字起こし一覧](https://dankezo.github.io/experz/people/lauren-tan/transcript-sources.json)を開きます。字幕が用意されているというだけでは、誰が何を話したかは確かめられません。根拠が足りない場合は、何が不足しているかを明示してください。

## ローカルで実行する

**Node.js 24** と **Python 3.12** を使用します。

```sh
npm ci
python -m pip install -r tools/requirements.txt
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

[ローカルサイト](http://127.0.0.1:4321/ja/)を開きます。UI の変更には `npm run dev` を使います。本番ビルドでは Markdown、JSON、RSS ファイルも生成されます。フォームは既定で本番のキューにリクエストを送信します。送信テストの前に `PUBLIC_EXPERZ_API` をローカルの Worker の URL に設定してください。

<details>
<summary><strong>プルリクエストを作成する前のチェック</strong></summary>

```sh
npm test
python -m unittest discover -s tests -v
python tools/experz.py validate --dist dist
python tools/experz.py eval
npx playwright install chromium
node scripts/browser.mjs
```

GitHub Pages と同じパスを使うため、ビルド時とブラウザテスト時の両方で `BASE_PATH=/experz/` を設定します。

</details>

## 対応言語と出典

UI は英語、ベトナム語、中国語、フランス語、ロシア語、スペイン語、フィリピノ語、タイ語、日本語、韓国語に対応しています。手法のデータパックは最初の 6 言語で提供しています。編集部による詳しい解説は主にベトナム語です。翻訳がない項目は、原文の言語で表示されることがあります。

毎日、公開されている情報源を巡回し、新しい資料を確認待ちのキューに追加します。人物を推薦するには、ウィキから一般公開されているリンクを 1 件送ってください。役に立つ知見があれば、記事 1 本でも掲載のきっかけになります。編集者が著者や発言者とその内容の裏付けを確認し、プルリクエストを経て公開します。

プロフィールは Experz が独自に作成しています。掲載は本人による推薦や公認を意味しません。原著作物の権利はそれぞれの権利者に帰属します。

[データ処理](../../tools/README.md) · [文字起こしの確認](../../tools/TRANSCRIPTS.md) · [Dot の使い方](../../DOT.md) · [推薦用 API](../../worker/README.md) · [参考プロジェクトの調査](../../RESEARCH.md) · [アートワーク](../../ART.md)
