[![Experz · 看专家如何解决实际问题](../media/experz.png)](https://dankezo.github.io/experz/zh/)

<p align="center"><a href="../../README.md">English</a> · <a href="vi.md">Tiếng Việt</a> · <strong>中文</strong> · <a href="fr.md">Français</a> · <a href="ru.md">Русский</a> · <a href="es.md">Español</a> · <a href="fil.md">Filipino</a> · <a href="th.md">ไทย</a> · <a href="ja.md">日本語</a> · <a href="ko.md">한국어</a></p>

# Experz

**从问题出发，了解专家的做法，回到原始出处核实。**

Experz 是一个独立的知识库，收录科技、金融、商业和医疗领域的演讲、文章和工作方法。读者可以直接跳到演讲中的相关片段，智能体也能通过一个带版本号的小文件获取同样的依据。

[浏览知识库](https://dankezo.github.io/experz/zh/) · [▶ 观看 32 秒预告片 · EN](https://dankezo.github.io/experz/media/) · [最新发布](https://dankezo.github.io/experz/zh/#news) · [智能体入口](https://dankezo.github.io/experz/llms.txt) · [来源覆盖情况](../../research/video-backlog.md)

## 从实际问题入手

| 问题 | 从哪里开始 |
| --- | --- |
| 模型为什么总是混淆两个类别？ | [训练前先抽查一批样本](https://dankezo.github.io/experz/zh/#lesson/inspect-training-data)，核对标签与样本内容是否相符。 |
| 按预设脚本测试容易漏掉哪些界面问题？ | [跳到 Lauren Tan 访谈的 36:08](https://dankezo.github.io/experz/zh/#original/tan-palmer-factory/2168)，再试着对搜索框做基于属性的测试。 |
| 多加一块 GPU 划算吗？ | [调整等待时间](https://dankezo.github.io/experz/zh/#read/musk-tomorrowx-training)，看看每秒处理的图片数量和单张图片的处理成本如何变化。 |

打开人物页面，可以浏览学习笔记、帖子、职业生涯中的关键节点和活动。点击 **复制给智能体**，即可把所选来源及其上下文一起复制出来。如果站内播放受限，可通过视频页上的链接前往发布方的网站观看。

## 获取单项技术资料

先查看[版本清单](https://dankezo.github.io/experz/manifest.json)，再搜索[对应语言的索引](https://dankezo.github.io/experz/index/en/search.json)，最后获取[所需的单项技术资料](https://dankezo.github.io/experz/techniques/inspect-training-data.json)。使用前请核实版本、原始出处和适用范围。

在本地构建完成后，从仓库根目录运行以下命令。

```sh
python tools/experz.py search "inspect training data" --lang en
python tools/experz.py get inspect-training-data --lang en
python tools/experz.py study --id tan-judges
```

查找视频内容时，先看[该人物的文字稿索引](https://dankezo.github.io/experz/people/lauren-tan/transcript-sources.json)。仅凭视频有字幕，无法确认某人说过什么。证据不足时，请说明还缺哪些信息。

## 在本地运行

使用 **Node.js 24** 和 **Python 3.12**。

```sh
npm ci
python -m pip install -r tools/requirements.txt
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

打开[本地页面](http://127.0.0.1:4321/zh/)。修改界面时运行 `npm run dev`。构建发布版本时，还会生成 Markdown、JSON 和 RSS 文件。测试提交功能前，请将 `PUBLIC_EXPERZ_API` 设为本地 Worker 的地址。表单默认会将请求发送至正式队列。

<details>
<summary><strong>提交拉取请求前的检查</strong></summary>

```sh
npm test
python -m unittest discover -s tests -v
python tools/experz.py validate --dist dist
python tools/experz.py eval
npx playwright install chromium
node scripts/browser.mjs
```

构建和运行浏览器测试时都要设置 `BASE_PATH=/experz/`，以便与 GitHub Pages 的路径保持一致。

</details>

## 语言与来源

界面支持英语、越南语、中文、法语、俄语、西班牙语、菲律宾语、泰语、日语和韩语。技术资料包提供前六种语言版本。长篇分析主要用越南语撰写。部分条目缺少译文时会显示原文。

系统每天扫描公开来源，将新资料加入待审核队列。推荐人物时，只需打开知识库，提交一个公开链接。只要内容值得学习，一篇文章就可以成为收录的起点。编辑会核实作者身份、内容归属和依据，再通过拉取请求发布。

Experz 独立编写人物资料。收录某人并不表示对方认可或支持本项目。原作的相关权利归各自的权利人所有。

[数据处理流程](../../tools/README.md) · [文字稿核对](../../tools/TRANSCRIPTS.md) · [Dot 工作流程](../../DOT.md) · [推荐接口](../../worker/README.md) · [项目调研](../../RESEARCH.md) · [美术素材](../../ART.md)
