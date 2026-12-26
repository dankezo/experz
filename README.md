[![Experz · A field guide to how experts work](docs/media/experz.png)](https://dankezo.github.io/experz/)

<p align="center"><strong>English</strong> · <a href="docs/readme/vi.md">Tiếng Việt</a> · <a href="docs/readme/zh.md">中文</a> · <a href="docs/readme/fr.md">Français</a> · <a href="docs/readme/ru.md">Русский</a> · <a href="docs/readme/es.md">Español</a> · <a href="docs/readme/fil.md">Filipino</a> · <a href="docs/readme/th.md">ไทย</a> · <a href="docs/readme/ja.md">日本語</a> · <a href="docs/readme/ko.md">한국어</a></p>

# Experz

[Quick and daily reading prompts](https://dankezo.github.io/experz/AGENTS.md) · [Editorial workflow](DOT.md)

**Search by problem. See how an expert approached it. Check the source.**

Experz is an independent wiki of expert talks, articles and methods across technology, design, economics, finance, business and health. People can jump to a moment in a talk. Agents can fetch the same evidence in a small, versioned file.

[Explore the wiki](https://dankezo.github.io/experz/) · [▶ Watch the 32-second trailer](https://dankezo.github.io/experz/media/) · [Latest posts](https://dankezo.github.io/experz/#news) · [Agent entry point](https://dankezo.github.io/experz/llms.txt) · [Source coverage](research/coverage-2026-12-26.md) · [Video backlog](research/video-backlog.md)

## Try it on a real problem

| Question | Where to start |
| --- | --- |
| Why does my model mix up two classes? | [Inspect a sample before training](https://dankezo.github.io/experz/#lesson/inspect-training-data) and compare your labels with the dataset. |
| Which UI bugs escape a scripted test? | [Jump to 36:08 with Lauren Tan](https://dankezo.github.io/experz/#original/tan-palmer-factory/2168) and try a property-based test on a search field. |
| Will a second GPU pay for itself? | [Change the time spent waiting](https://dankezo.github.io/experz/#read/musk-tomorrowx-training) and compare throughput with cost per image. |

Open a profile to browse lessons, posts, career milestones and events. Use **Copy for agent** to share the selected source with its context. Video pages link back to the publisher if playback is restricted.

## Fetch one technique

Start with the [manifest](https://dankezo.github.io/experz/manifest.json), search a [language index](https://dankezo.github.io/experz/index/en/search.json), then fetch a [single technique](https://dankezo.github.io/experz/techniques/inspect-training-data.json). Check its version, original source and limitations before using it.

After building locally, run these commands from the repository root.

```sh
python tools/experz.py search "inspect training data" --lang en
python tools/experz.py get inspect-training-data --lang en
python tools/experz.py study --id tan-judges
python tools/experz.py study --lang vi --id tan-judges
```

For video research, start with [one person's transcript index](https://dankezo.github.io/experz/people/lauren-tan/transcript-sources.json). A caption track alone does not establish what someone said. If the evidence is incomplete, say what is missing.

## Run locally

Use **Node.js 24** and **Python 3.12**.

```sh
npm ci
python -m pip install -r tools/requirements.txt
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

Open [localhost](http://127.0.0.1:4321/). Use `npm run dev` for UI changes. The production build also generates Markdown, JSON and RSS. Set `PUBLIC_EXPERZ_API` to a local Worker before testing submissions. The default form sends real requests.

<details>
<summary><strong>Checks before a pull request</strong></summary>

```sh
npm test
python -m unittest discover -s tests -v
python tools/experz.py validate --dist dist
python tools/experz.py eval
npx playwright install chromium
node scripts/browser.mjs
```

Set `BASE_PATH=/experz/` for both the build and browser tests to match GitHub Pages.

</details>

## Languages and sources

The interface supports English, Vietnamese, Chinese, French, Russian, Spanish, Filipino, Thai, Japanese and Korean. Technique packs and summaries cover the first six. The English and Vietnamese reading editions share source IDs and timestamps. English guides are shorter, independently edited versions. When a local edition is missing, readers see a labeled English fallback or the author's original post.

The study CLI defaults to English. Use [the English index](https://dankezo.github.io/experz/studies/index.en.json) or [the Vietnamese index](https://dankezo.github.io/experz/studies/index.json) to find the matching Markdown and version. The two editions have independent hashes.

Daily scans queue public sources for review. To suggest someone, open the wiki and submit one public link. A single article can be enough if it teaches something useful. Editors check attribution and evidence before publishing through a pull request.

The [discovery run](https://github.com/dankezo/experz/actions/workflows/discover.yml) reports published post dates separately from unreviewed leads and missing transcripts. The scheduled [Pages build](https://github.com/dankezo/experz/actions/workflows/site.yml) refreshes available public counters. A successful build alone says nothing about the age of a profile. Bookmarks stay in your browser.

To compare a downloaded `discovery-review` artifact with the current checkout over the last 30 days, run `node scripts/freshness.mjs --dir path/to/discovery-review`.

Profiles are independently compiled. Inclusion does not imply endorsement. Original works remain with their respective owners.

[Pipeline](tools/README.md) · [Transcript review](tools/TRANSCRIPTS.md) · [Dot workflow](DOT.md) · [Request API](worker/README.md) · [Research](RESEARCH.md) · [New fields and sources](research/fields.md) · [Artwork](ART.md)
