[![Experz · 전문가의 일하는 방식을 배우는 실전 가이드](../media/experz.png)](https://dankezo.github.io/experz/ko/)

<p align="center"><a href="../../README.md">English</a> · <a href="vi.md">Tiếng Việt</a> · <a href="zh.md">中文</a> · <a href="fr.md">Français</a> · <a href="ru.md">Русский</a> · <a href="es.md">Español</a> · <a href="fil.md">Filipino</a> · <a href="th.md">ไทย</a> · <a href="ja.md">日本語</a> · <strong>한국어</strong></p>

# Experz

**문제로 검색하고, 전문가가 어떻게 접근했는지 살펴본 뒤, 원문을 확인하세요.**

Experz는 기술, 금융, 비즈니스, 보건 분야의 강연, 글, 실무 기법을 모아 독립적으로 운영하는 위키입니다. 독자는 강연에서 원하는 대목으로 바로 이동할 수 있습니다. AI 에이전트는 같은 근거 자료를 버전이 명시된 작은 파일로 받아 볼 수 있습니다.

[위키 둘러보기](https://dankezo.github.io/experz/ko/) · [▶ 32초 소개 영상 · EN](https://dankezo.github.io/experz/media/) · [최신 게시물](https://dankezo.github.io/experz/ko/#news) · [에이전트용 안내](https://dankezo.github.io/experz/llms.txt) · [출처 조사 현황](../../research/video-backlog.md)

## 실제 문제로 시작하기

| 궁금한 점 | 먼저 해 볼 일 |
| --- | --- |
| 모델이 두 클래스를 자꾸 혼동하는 이유는 뭘까요? | [학습 전에 표본을 추출](https://dankezo.github.io/experz/ko/#lesson/inspect-training-data)해 데이터와 레이블이 일치하는지 확인하세요. |
| 정해진 시나리오를 따르는 테스트는 어떤 UI 버그를 놓칠까요? | [Lauren Tan의 인터뷰를 36분 8초부터 시청](https://dankezo.github.io/experz/ko/#original/tan-palmer-factory/2168)하고 검색창에 속성 기반 테스트를 적용해 보세요. |
| GPU를 한 대 더 추가하면 비용을 회수할 수 있을까요? | [대기 시간을 조절](https://dankezo.github.io/experz/ko/#read/musk-tomorrowx-training)하면서 초당 처리하는 이미지 수와 이미지 한 장당 처리 비용을 비교하세요. |

프로필에서 학습 자료, 게시물, 주요 경력과 행사 정보를 확인할 수 있습니다. **에이전트용 복사** 버튼을 누르면 선택한 출처를 맥락과 함께 공유할 수 있습니다. 위키에서 동영상 재생이 제한된 경우 동영상 페이지의 링크를 통해 원본 게시처로 이동하세요.

## 기법 한 건만 가져오기

[매니페스트](https://dankezo.github.io/experz/manifest.json)를 확인하고 [언어별 색인](https://dankezo.github.io/experz/index/en/search.json)을 검색한 다음 [필요한 기법의 파일](https://dankezo.github.io/experz/techniques/inspect-training-data.json)을 내려받으세요. 적용하기 전에 버전과 원문 출처, 적용 범위와 한계를 확인하세요.

로컬에서 사이트를 빌드한 후 저장소의 루트 디렉터리에서 다음 명령어를 실행하세요.

```sh
python tools/experz.py search "inspect training data" --lang en
python tools/experz.py get inspect-training-data --lang en
python tools/experz.py study --id tan-judges
```

동영상을 조사할 때는 [인물별 녹취록 색인](https://dankezo.github.io/experz/people/lauren-tan/transcript-sources.json)에서 시작하세요. 자막이 있다는 사실만으로는 누가 어떤 말을 했는지 확인할 수 없습니다. 근거가 부족하면 어떤 자료가 더 필요한지 명시하세요.

## 로컬에서 실행하기

**Node.js 24**와 **Python 3.12**를 사용합니다.

```sh
npm ci
python -m pip install -r tools/requirements.txt
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

[로컬 사이트](http://127.0.0.1:4321/ko/)를 여세요. UI를 수정할 때는 `npm run dev`를 사용하세요. 배포용 빌드에서는 Markdown, JSON, RSS 파일도 생성됩니다. 기본 설정에서는 양식이 실제 운영 큐로 요청을 전송합니다. 제출 기능을 테스트하기 전에 `PUBLIC_EXPERZ_API`를 로컬 Worker의 URL로 설정하세요.

<details>
<summary><strong>풀 리퀘스트를 열기 전 확인 사항</strong></summary>

```sh
npm test
python -m unittest discover -s tests -v
python tools/experz.py validate --dist dist
python tools/experz.py eval
npx playwright install chromium
node scripts/browser.mjs
```

GitHub Pages와 경로를 일치시키려면 빌드할 때와 브라우저 테스트를 실행할 때 모두 `BASE_PATH=/experz/`를 설정하세요.

</details>

## 지원 언어와 출처

인터페이스는 영어, 베트남어, 중국어, 프랑스어, 러시아어, 스페인어, 필리핀어, 태국어, 일본어, 한국어를 지원합니다. 기법 데이터 팩은 앞의 여섯 언어로 제공됩니다. 편집자가 작성한 긴 해설은 주로 베트남어로 제공되며, 번역이 없는 일부 항목은 원문 언어로 표시됩니다.

매일 공개 출처를 살펴보고 새 자료를 검토 대기열에 추가합니다. 인물을 추천하려면 위키에서 공개 링크 하나를 제출하세요. 유용한 지식을 얻을 수 있는 글이라면 한 편으로도 충분합니다. 편집자가 작성자와 발언자, 근거 자료를 확인한 다음 풀 리퀘스트를 거쳐 게시합니다.

Experz는 프로필을 독립적으로 작성합니다. 위키에 소개되었다고 해서 당사자가 이 프로젝트를 지지하거나 승인했다는 뜻은 아닙니다. 원저작물에 대한 권리는 각 권리자에게 있습니다.

[데이터 처리 과정](../../tools/README.md) · [녹취록 검토](../../tools/TRANSCRIPTS.md) · [Dot 사용법](../../DOT.md) · [인물 추천 API](../../worker/README.md) · [참고 프로젝트 조사](../../RESEARCH.md) · [아트워크](../../ART.md)
