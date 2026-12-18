import { SourceReader } from "./SourceReader";
import { Sprite } from "./Sprite";
import { depth, Study, Journey, LessonVideo, videoFrom, clock } from "./Depth";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Globe2,
  Layers3,
  LayoutGrid,
  List,
  Plus,
  Flame,
  Search,
  SlidersHorizontal,
  X,
  GitCompareArrows,
  FileJson2,
  CheckCircle2,
  Terminal,
  ExternalLink,
  SquareDashedMousePointer,
  BrainCircuit,
  Wrench,
  Bot,
  Cpu,
  Share2,
  Rss,
  BookMarked,
  Code2,
} from "lucide-react";
import {
  locales,
  strings,
  accent,
  type Person,
  type Lesson,
  type Lang,
  type Link,
} from "./ui";
import { submit } from "./send";

import { Ticker, CopyAgent, News, Story, words, type Activity } from "./News";
type Props = {
  items: Activity[];
  experts: Person[];
  cards: Lesson[];
  lang: Lang;
  base: string;
};
function remember<T>(key: string, initial: T) {
  const [v, set] = useState(initial);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) set(JSON.parse(raw));
    } catch {}
  }, [key]);
  return [
    v,
    (next: T) => {
      set(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
    },
  ] as const;
}
const clean = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
const match = (q: string, items: string[]) => {
  if (!q.trim()) return true;
  const content = clean(items.join(" "));
  const terms = clean(q).match(/[\p{L}\p{N}]+/gu) || [];
  if (terms.length <= 3) return terms.every((term) => content.includes(term));
  const core = terms.filter(
    (term) =>
      ![
        "lam",
        "the",
        "nao",
        "de",
        "cach",
        "toi",
        "muon",
        "how",
        "can",
        "the",
        "do",
        "i",
        "to",
        "a",
        "an",
      ].includes(term),
  );
  return (
    core.length > 0 &&
    core.filter((term) => content.includes(term)).length >=
      Math.ceil(core.length * 0.7)
  );
};
const styleFor = (id: string) =>
  ({ "--accent": accent[id] || "#c1ff71" }) as CSSProperties;
const uniq = <T,>(items: T[]) => [...new Set(items)];
const nav = ["discover", "techniques", "news", "saved"];
const icons = [Compass, Layers3, Flame, Bookmark];
const topics = ["AI Agents", "Deep Learning", "Engineering"];
const topicIcons = [LayoutGrid, Bot, BrainCircuit, Wrench];
const external = { target: "_blank", rel: "noreferrer noopener" };
export default function App({ experts, cards, lang, base, items }: Props) {
  const t = strings(lang),
    w = words(lang);
  const navNames = [t.discover, t.techniques, t.news, t.saved],
    sortNames = [t.featured, t.byName, t.newest],
    levels = [t.easy, t.medium, t.advanced];
  const [route, setRoute] = useState("discover");
  const [query, setQuery] = useState("");
  const [topic, filter] = useState("");
  const [sort, order] = useState(0);
  const [tool, setTool] = useState("");
  const [level, setLevel] = useState("");
  const [grid, toggle] = remember("layout", true);
  const [saved, save] = remember<string[]>("bookmarks", []);
  const [done, complete] = remember<string[]>("learned", []);
  const [recent, track] = remember<string[]>("recent", []);
  const [pair, compare] = useState<string[]>([]);
  const [showRequest, request] = useState(false);
  const [copied, copy] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const [page, id, tab = "0"] = route.split("/");
  const person = experts.find((p) => p.id === id);
  const lesson = cards.find((c) => c.id === id);
  const article = items.find((a) => a.id === id);
  const author = (c: Lesson) => experts.find((p) => p.id === c.person)!;
  const jump = (path: string) => {
    location.hash = path;
  };
  function reset() {
    setQuery("");
    filter("");
    setLevel("");
    setTool("");
    order(0);
  }
  useEffect(() => {
    const go = () => {
      const next = location.hash.slice(1) || "discover";
      setRoute(next === "paths" ? "news" : next);
      reset();
      copy(false);
      if (next.startsWith("person/") && next.split("/").length > 2) {
        requestAnimationFrame(() =>
          document.querySelector(".tabs")?.scrollIntoView({ block: "start" }),
        );
      } else if (next.startsWith("read/") && next.split("/").length > 2) {
        requestAnimationFrame(() =>
          document.querySelector(".video")?.scrollIntoView({ block: "start" }),
        );
      } else window.scrollTo(0, 0);
    };
    const key = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === "k" &&
        (e.metaKey || e.ctrlKey) &&
        !modal.current?.open
      ) {
        e.preventDefault();
        if (!search.current) jump("discover");
        setTimeout(() => search.current?.focus(), 80);
      }
    };
    go();
    addEventListener("hashchange", go);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("hashchange", go);
      removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    if (lesson) track(uniq([lesson.id, ...recent]).slice(0, 8));
    document.title =
      ((article && (lang === "vi" ? article.headline : article.title)) ||
        lesson?.title ||
        person?.name ||
        navNames[nav.indexOf(page)] ||
        t.discover) + " · EXPERZ";
  }, [route]);
  useEffect(() => {
    if (showRequest) modal.current?.showModal();
    else modal.current?.close();
  }, [showRequest]);
  function bookmark(key: string) {
    const yes = saved.includes(key);
    return (
      <button
        className={"bookmark icon " + (yes ? "on" : "")}
        aria-label={(yes ? t.unsave : t.save) + " " + key}
        aria-pressed={yes}
        onClick={() =>
          save(yes ? saved.filter((x) => x !== key) : [key, ...saved])
        }
      >
        <Bookmark size={17} fill={yes ? "currentColor" : "none"} />
      </button>
    );
  }
  function art(p: Person) {
    return (
      <img
        className="art"
        src={base + "art/" + p.id + ".webp"}
        width={600}
        height={400}
        alt=""
        loading="lazy"
      />
    );
  }
  function companion(p: Person) {
    return <Companion base={base} id={p.id} />;
  }
  function peopleGrid(list: Person[]) {
    return (
      <div className={grid ? "people" : "people compact"}>
        {list.map((p) => (
          <article key={p.id} className="persona" style={styleFor(p.id)}>
            <a href={"#person/" + p.id}>
              <div className="portrait">
                {art(p)}
                <span className="scan" aria-hidden="true" />
              </div>
              <div className="identity">
                {companion(p)}
                <h2>{p.name}</h2>
                <p>{p.role}</p>
                <div className="stat">
                  <span className="tag">{p.topics[0]}</span>
                  <span>
                    <BookOpen size={14} />
                    {cards.filter((c) => c.person === p.id).length +
                      items.filter((a) => a.person === p.id).length}
                  </span>
                </div>
              </div>
            </a>
            {bookmark(p.id)}
            <CopyAgent
              lang={lang}
              base={base}
              person={p}
              lessons={cards.filter((c) => c.person === p.id)}
              compact
            />
          </article>
        ))}
        {!query && !topic && page === "discover" && list.length % 2 === 1 && (
          <button className="invite" onClick={() => request(true)}>
            <Plus />
            {t.request}
          </button>
        )}
      </div>
    );
  }
  const active =
    page === "discover" || page === "person"
      ? 0
      : page === "lesson"
        ? 1
        : page === "read"
          ? 2
          : nav.indexOf(page);
  const toolbar = (
    <div className="view">
      <label>
        <SlidersHorizontal size={15} />
        {sortNames[sort]}
        <ChevronDown size={14} />
        <select
          aria-label={t.featured}
          value={sort}
          onChange={(e) => order(+e.target.value)}
        >
          {[0, 1, 2].map((i) => (
            <option key={i} value={i}>
              {sortNames[i]}
            </option>
          ))}
        </select>
      </label>
      {page === "discover" && (
        <div className="seg">
          {[LayoutGrid, List].map((Icon, i) => (
            <button
              key={i}
              className={grid === (i === 0) ? "on" : ""}
              onClick={() => toggle(i === 0)}
              aria-label={i === 0 ? t.grid : t.list}
            >
              <Icon size={17} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
  const searchBox = (
    <div className="search">
      <Search size={21} />
      <input
        ref={search}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={
          page === "person" ? t.search + " · " + person?.name : t.query
        }
        aria-label={t.search}
        onKeyDown={(e) => {
          if (e.key === "Escape") reset();
        }}
      />
      {query ? (
        <button onClick={reset} aria-label={t.clear}>
          <X size={19} />
        </button>
      ) : (
        <kbd>Ctrl K</kbd>
      )}
    </div>
  );
  const byName = (a: string, b: string) => a.localeCompare(b, lang);
  const latest = [...cards].sort(
    (a, b) =>
      b.updated.localeCompare(a.updated) ||
      (b.source.date || "").localeCompare(a.source.date || ""),
  );
  const filtered = (sort === 2 ? latest : cards).filter(
    (c) =>
      (!topic || [c.topic, ...author(c).topics].includes(topic)) &&
      (!tool || c.tools.some((l) => l.label === tool)) &&
      (!level || +level === c.level) &&
      match(query, [
        author(c).name,
        c.title,
        c.summary,
        c.topic,
        c.id,
        ...c.tools.map((l) => l.label),
        ...c.steps,
      ]),
  );
  if (sort === 1) filtered.sort((a, b) => byName(a.title, b.title));
  const results = query.trim()
    ? items.filter(
        (a) =>
          match(query, [
            a.title,
            a.headline,
            a.note,
            a.locator,
            a.study.analysis,
            a.study.example,
            ...a.study.chapters.flatMap((c) => [c.title, c.note]),
          ]) &&
          (!topic ||
            experts.find((p) => p.id === a.person)?.topics.includes(topic)),
      )
    : [];
  const plist = experts.filter(
    (p) =>
      (!topic || p.topics.includes(topic)) &&
      (match(query, [
        p.name,
        p.role,
        ...p.topics,
        ...(p.life?.events.map((e) => e.title) ?? []),
      ]) ||
        filtered.some((c) => c.person === p.id) ||
        results.some((a) => a.person === p.id)),
  );
  if (sort === 0 && query.trim()) {
    const direct = (p: Person) =>
      Number(match(query, [p.name, p.role, ...p.topics]));
    plist.sort((a, b) => direct(b) - direct(a));
  }
  if (sort === 1) plist.sort((a, b) => byName(a.name, b.name));
  if (sort === 2)
    plist.sort(
      (a, b) =>
        latest.findIndex((c) => c.person === a.id) -
        latest.findIndex((c) => c.person === b.id),
    );
  function lessonRows(list: Lesson[]) {
    return (
      <div className="rows">
        {list.map((c) => (
          <article key={c.id} className="row" style={styleFor(c.person)}>
            <a href={"#lesson/" + c.id}>
              <Sprite
                base={base}
                className="art lessonArt"
                width={144}
                height={96}
                loading="lazy"
                alt=""
                path={"lessons/" + c.id + ".svg"}
              />
              <div>
                <small>
                  {page === "person" ? levels[c.level - 1] : author(c).name}{" "}
                  <i /> {c.topic}
                </small>
                <h3>
                  {done.includes(c.id) && <CheckCircle2 size={15} />} {c.title}
                </h3>
                <p>{c.summary}</p>
              </div>
              <span className="level">
                <Level n={c.level} />
                {levels[c.level - 1]}
              </span>
            </a>
            <div className="rowActions">
              <CopyAgent
                lang={lang}
                base={base}
                person={author(c)}
                card={c}
                compact
              />
              {bookmark(c.id)}
            </div>
          </article>
        ))}
      </div>
    );
  }
  function selection(
    title: string,
    values: string[],
    value: string,
    action: (v: string) => void,
    isLevel = false,
  ) {
    return (
      <select
        aria-label={title}
        value={value}
        onChange={(e) => action(e.target.value)}
      >
        <option value="">{title}</option>
        {values.map((v) => (
          <option key={v} value={v}>
            {isLevel ? levels[Number(v) - 1] : v}
          </option>
        ))}
      </select>
    );
  }
  function links(list: Link[]) {
    return (
      <div className="links">
        {list
          .filter((l, i) => list.findIndex((y) => y.url === l.url) === i)
          .map((l) => (
            <a
              {...(l.url.startsWith("#") ? {} : external)}
              key={l.url}
              href={l.url}
            >
              {l.label}{" "}
              {l.url.startsWith("#") ? (
                <ChevronRight size={15} />
              ) : (
                <ArrowUpRight size={15} />
              )}
            </a>
          ))}
      </div>
    );
  }
  function heading(title: string, side?: ReactNode) {
    return (
      <div className="sectionTitle">
        <h2>{title}</h2>
        {side}
      </div>
    );
  }
  const nothing = (
    <div className="nothing">
      <Search />
      <h3>{t.noResults}</h3>
      <button onClick={reset}>{t.reset}</button>
    </div>
  );
  const back = (to: string, title: string) => (
    <a className="back" href={"#" + to}>
      <ArrowLeft size={16} />
      {title}
    </a>
  );
  function evidence(c: Lesson) {
    return (
      <a className="evidence" href={c.source.url} {...external}>
        <span>
          <strong>{c.source.title}</strong>
          <small>
            {c.source.locator} · {c.source.lang.toUpperCase()} {c.source.date}
          </small>
        </span>
        <ExternalLink size={18} />
      </a>
    );
  }
  function content(c: Lesson) {
    return (
      <div className="content" style={styleFor(c.person)}>
        <small>
          {author(c).name} <i /> {c.topic} <i /> {levels[c.level - 1]} <i />{" "}
          {t.single}
        </small>

        {page !== "compare" && (
          <>
            <h1 lang="en">{c.source.title}</h1>
            {videoFrom(c.source.url) ? (
              <LessonVideo card={c} lang={lang} items={items} />
            ) : (
              <SourceReader
                key={c.source.url}
                title={c.source.title}
                url={c.source.url}
                lang={lang}
              />
            )}
          </>
        )}
        <div className={page === "compare" ? "" : "editorial"}>
          {page === "compare" ? (
            <>
              <h1>{c.title}</h1>
              <Sprite
                base={base}
                className="lessonHero"
                width={432}
                height={288}
                path={"lessons/" + c.id + ".svg"}
                alt=""
              />
            </>
          ) : (
            <>
              <small>EXPERZ　/　{depth(lang)[4]}</small>
              <h2>{c.title}</h2>
            </>
          )}
          <p>{c.summary}</p>
        </div>
        {page === "compare" && (
          <CopyAgent lang={lang} base={base} person={author(c)} card={c} />
        )}
        <h3>{t.steps}</h3>
        <ol>
          {c.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
        <h3>{t.limits}</h3>
        <p>{c.limit}</p>
        <div className="exercise">
          <h3>
            <SquareDashedMousePointer size={18} />
            {t.exercise}
          </h3>
          {c.exercise}
        </div>
        {links(c.tools)}
        <h3>{t.sources}</h3>
        {evidence(c)}
        <small className="meta">
          {t.edited} Experz ·{" "}
          {c.locale === c.source.lang ? t.original : t.translated} (
          {c.locale.toUpperCase()}) · {c.updated} · v{c.version.slice(0, 7)}
        </small>
      </div>
    );
  }
  function profile(p: Person) {
    const all = cards.filter((c) => c.person === p.id),
      tree = [...all].sort((a, b) => a.level - b.level);
    const feed = items.filter((a) => a.person === p.id);
    const videos = feed.filter((a) => a.study.video);
    const standalone = all.filter((c) => {
      const v = videoFrom(c.source.url);
      return v && !videos.some((a) => a.study.video === v.id);
    });
    const films =
      videos.length +
      new Set(standalone.map((c) => videoFrom(c.source.url)?.id)).size;
    const groupItems = (kind: Activity["kind"]) =>
      kind === "video" ? videos : feed.filter((a) => a.kind === kind);
    const count = feed.length + all.length;
    const library = feed.flatMap((a) =>
      a.study.chapters.map((c) => ({ ...c, item: a })),
    );
    const lessonsFound = tree.filter((c) =>
      match(query, [
        c.title,
        c.summary,
        c.topic,
        ...c.steps,
        ...c.tools.map((l) => l.label),
      ]),
    );
    const sourcesFound = feed.filter((a) =>
      match(query, [
        a.headline,
        a.title,
        a.note,
        a.study.analysis,
        a.study.example,
      ]),
    );
    const notesFound = library.filter((c) =>
      match(query, [c.title, c.note, c.item.title, c.item.headline]),
    );
    const groups = ["post", "talk", "video"] as const;
    const show = (a: Activity) => (
      <Story key={a.id} item={a} base={base} expert={p} lang={lang} />
    );
    return (
      <section style={styleFor(p.id)}>
        {back("discover", t.discover)}
        <div className="profile">
          <div className="portrait">
            {art(p)}
            <span className="scan" aria-hidden="true" />
          </div>
          <div>
            <small>{p.topics.join(" / ")}</small>
            <h1>
              {p.name} {bookmark(p.id)}
            </h1>
            <b>{p.role}</b>
            <p>{p.bio}</p>
            <div className="profileCounts">
              {[
                [1, count, t.lessons],
                [2, feed.filter((a) => a.kind === "post").length, w.post],
                [4, films, w.video],
              ].map(([key, num, name]) => (
                <a href={"#person/" + p.id + "/" + key} key={key}>
                  <strong>{num}</strong>
                  {name}
                </a>
              ))}
            </div>
            <div className="bioLinks">
              <CopyAgent lang={lang} base={base} person={p} lessons={all} />
              {links(p.links.slice(0, 3))}
            </div>
          </div>
        </div>
        <div className="tabs">
          {[0, 8, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const x = [
              t.overview,
              t.lessons,
              w.post,
              w.talk,
              w.video,
              "Agent",
              t.links,
              t.sources,
              depth(lang)[0],
            ][i];
            return (
              <a
                key={x}
                href={"#person/" + p.id + "/" + i}
                aria-current={Number(tab) === i ? "page" : undefined}
                className={Number(tab) === i ? "active" : ""}
              >
                {x}
              </a>
            );
          })}
        </div>

        {tab === "0" && (
          <>
            <div className="starter">
              {heading(
                t.lessons + " · " + count,
                <a href={"#person/" + p.id + "/1"}>
                  {t.seeAll} <ArrowRight size={16} />
                </a>,
              )}
              {lessonRows(tree.slice(0, 2))}
            </div>
            <Journey expert={p} lang={lang} items={items} />
            {groups.map((kind, i) => {
              const group =
                kind === "video"
                  ? videos.filter((a) => a.kind === "video")
                  : groupItems(kind);
              return (
                <div key={kind} className="group">
                  {heading(
                    w[kind] + " · " + (kind === "video" ? films : group.length),
                    <a href={"#person/" + p.id + "/" + (i + 2)}>
                      {t.seeAll} <ArrowRight size={16} />
                    </a>,
                  )}
                  <div className="stream">{group.slice(0, 2).map(show)}</div>
                </div>
              );
            })}
          </>
        )}
        {tab === "8" && <Journey expert={p} lang={lang} items={items} full />}
        {tab === "1" && (
          <>
            {heading(
              t.lessons,
              <small>
                {[...all, ...feed].filter((c) => done.includes(c.id)).length} /{" "}
                {count}
              </small>,
            )}
            {searchBox}
            <div className="contentsLinks">
              {[
                [t.techniques, lessonsFound.length, "methods"],
                [depth(lang)[4], sourcesFound.length, "sources"],
                [depth(lang)[6], notesFound.length, "moments"],
              ].map(([label, n, key]) => (
                <button
                  key={key}
                  disabled={!n}
                  onClick={() =>
                    document
                      .getElementById(String(key))
                      ?.scrollIntoView({ block: "start" })
                  }
                >
                  <b>{n}</b>
                  {label}
                </button>
              ))}
            </div>
            {!lessonsFound.length &&
              !sourcesFound.length &&
              !notesFound.length &&
              nothing}
            <div id="methods">{lessonRows(lessonsFound)}</div>
            {!!sourcesFound.length &&
              heading(depth(lang)[4] + " · " + sourcesFound.length)}
            <div id="sources" className="studyIndex">
              {sourcesFound.map((a) => (
                <a href={"#read/" + a.id} key={a.id}>
                  <Sprite
                    base={base}
                    path={"stories/" + a.id + ".svg"}
                    width={76}
                    height={51}
                    alt=""
                  />
                  <span>
                    <small>
                      {w[a.kind]} · {a.date || w.undated}
                    </small>
                    {done.includes(a.id) && "✓ "}
                    {lang === "vi" ? a.headline : a.title}
                  </span>
                  <ChevronRight size={16} />
                </a>
              ))}
            </div>
            {!!notesFound.length && (
              <>
                {heading(depth(lang)[6] + " · " + notesFound.length + " · VI")}
                <div id="moments" className="studyIndex">
                  {notesFound.map((c) => (
                    <a
                      href={"#read/" + c.item.id + "/" + c.time}
                      key={c.item.id + c.time}
                    >
                      <b>{clock(c.time)}</b>
                      <span>
                        <small>{c.item.headline}</small>
                        {c.title}
                      </span>
                      <ChevronRight size={16} />
                    </a>
                  ))}
                </div>
              </>
            )}
          </>
        )}
        {groups.map(
          (kind, i) =>
            String(i + 2) === tab && (
              <div key={kind}>
                {kind === "video" &&
                  heading(
                    w.video + " · " + films,
                    <small>
                      {depth(lang)[6]} · {library.length}
                    </small>,
                  )}
                <div className="stream">{groupItems(kind).map(show)}</div>
                {kind === "video" && standalone.length > 0 && (
                  <>
                    {heading(standalone[0].source.title)}
                    {lessonRows(standalone)}
                  </>
                )}
              </div>
            ),
        )}
        {tab === "6" &&
          links([
            ...p.links,
            ...all.flatMap((c) => c.tools),
            ...feed.flatMap((a) => a.resources || []),
          ])}
        {tab === "7" &&
          links(feed.map((a) => ({ label: a.title, url: "#read/" + a.id })))}
        {tab === "7" &&
          all.map((c) => (
            <div key={c.id}>
              <h3>{c.title}</h3>
              {evidence(c)}
            </div>
          ))}
        {tab === "5" && (
          <div className="agent">
            <Terminal />
            <h2>Agent · {p.name}</h2>
            {links([
              {
                label: "Markdown · " + lang.toUpperCase(),
                url: base + "people/" + p.id + "/context." + lang + ".md",
              },
              { label: "Manifest", url: base + "manifest.json" },
              {
                label: depth(lang)[0] + " · JSON",
                url: base + "people/" + p.id + "/profile.json",
              },
              {
                label: t.feed + " · JSON",
                url: base + "people/" + p.id + "/activity.json",
              },
              ...all.map((c) => ({
                label: c.title + " · JSON",
                url: base + "techniques/" + c.id + ".json",
              })),
            ])}
          </div>
        )}
      </section>
    );
  }
  const header = (
    <header>
      <div className="wrap bar">
        <a className="logo" href="#discover" onClick={reset}>
          <img src={base + "icon.svg"} alt="" width="32" height="30" />
          EXPERZ
        </a>
        <nav>
          {nav.map((k, i) => {
            const Icon = icons[i];
            return (
              <a
                key={k}
                className={i === active ? "active" : ""}
                href={"#" + k}
                onClick={reset}
              >
                <Icon size={18} />
                {navNames[i]}
              </a>
            );
          })}
        </nav>
        <div className="actions">
          <label className="language">
            <Globe2 size={17} />
            {lang.toUpperCase()}
            <ChevronDown size={14} />
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => {
                let l = e.target.value;
                location.assign(
                  base + (l === "vi" ? "" : l + "/") + location.hash,
                );
              }}
            >
              {Object.entries(locales).map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <button
            className="primary"
            aria-label={t.suggest + " · Request a person"}
            onClick={() => request(true)}
          >
            <Plus size={18} />
            {t.suggest}
          </button>
        </div>
      </div>
    </header>
  );
  const seen = recent
    .map((x) => cards.find((c) => c.id === x))
    .filter(Boolean) as Lesson[];
  const chosen = cards.filter((c) => saved.includes(c.id));
  const persons = experts.filter((p) => saved.includes(p.id));
  const kept = items.filter((a) => saved.includes(a.id));
  const comparePick = (i: number) => (
    <select
      aria-label={t.techniques + " " + (i + 1)}
      value={pair[i] || ""}
      onChange={(e) => {
        let n = [...pair];
        n[i] = e.target.value;
        compare(n);
      }}
    >
      <option value="">
        {t.techniques} {i + 1}
      </option>
      {cards.map((c) => (
        <option key={c.id} value={c.id} disabled={pair[1 - i] === c.id}>
          {author(c).name} · {c.title}
        </option>
      ))}
    </select>
  );
  const next =
    lesson &&
    cards.find(
      (c) =>
        c.person === lesson.person &&
        c.id !== lesson.id &&
        !done.includes(c.id),
    )?.id;
  const newsProps = { items, lang, base, experts };
  return (
    <>
      {header}
      {page === "discover" && (
        <section
          className="hero"
          style={
            {
              "--city": "url(" + base + "city.png)",
              "--sky": "url(" + base + "sky.svg)",
              "--still-sky": "url(" + base + "still/sky.svg)",
            } as CSSProperties
          }
        >
          <div className="wrap">
            <h1>
              {t.verb} <em>{t.experts}</em>
              <span className="sparkle" aria-hidden="true">
                ✦
              </span>
            </h1>
            {searchBox}
          </div>
        </section>
      )}
      <main key={page === "read" ? id : route} className={"wrap " + page}>
        {page === "discover" && (
          <>
            {!query && !topic && <Ticker {...newsProps} />}
            <div className="filters">
              <div className="pills">
                {[
                  "",
                  ...topics,
                  ...uniq(experts.map((p) => p.topics[0])).filter(
                    (a) => !topics.includes(a),
                  ),
                ].map((x, i) => {
                  const Icon = topicIcons[i] || Cpu;
                  return (
                    <button
                      key={x}
                      className={topic === x ? "selected" : ""}
                      onClick={() => filter(x)}
                    >
                      <Icon size={16} />
                      {x || t.all}
                      {i === 0 && <small>{experts.length}</small>}
                    </button>
                  );
                })}
              </div>
              {toolbar}
            </div>
            {plist.length ? peopleGrid(plist) : nothing}
            {query || topic ? (
              <>
                {results.length > 0 && (
                  <>
                    {heading(t.feed)}
                    <div className="stream">
                      {results.map((item) => (
                        <Story
                          key={item.id}
                          item={item}
                          lang={lang}
                          base={base}
                          expert={experts.find((p) => p.id === item.person)!}
                        />
                      ))}
                    </div>
                  </>
                )}
                {filtered.length > 0 && (
                  <>
                    {heading(t.techniques)}
                    {lessonRows(filtered)}
                  </>
                )}
              </>
            ) : (
              <>
                <News {...newsProps} preview />
                {heading(
                  t.latest,
                  <a href="#latest">
                    {t.seeAll}
                    <ArrowRight size={16} />
                  </a>,
                )}
                {lessonRows(latest.slice(0, 4))}
              </>
            )}
          </>
        )}
        {page === "techniques" && (
          <>
            <div className="sectionTitle">
              <h1>{t.techniques}</h1>
              <a className="secondary" href="#compare">
                <GitCompareArrows size={17} />
                {t.compare}
              </a>
            </div>
            {searchBox}
            <div className="filters">
              <div className="pills">
                {selection(
                  t.topic,
                  uniq(cards.map((c) => c.topic)),
                  topic,
                  filter,
                )}
                {selection(
                  t.tools,
                  uniq(cards.flatMap((c) => c.tools.map((l) => l.label))),
                  tool,
                  setTool,
                )}
                {selection(t.level, ["1", "2", "3"], level, setLevel, true)}
              </div>
              {toolbar}
            </div>
            {filtered.length ? lessonRows(filtered) : nothing}
          </>
        )}
        {page === "latest" && (
          <>
            {back("discover", t.discover)}
            {heading(
              t.latest,
              <a href={base + "rss.xml"}>
                <Rss size={16} />
                RSS
              </a>,
            )}
            {lessonRows(latest)}
          </>
        )}
        {page === "saved" && (
          <>
            {heading(t.saved)}
            {persons.length > 0 && peopleGrid(persons)}
            {lessonRows(chosen)}
            {kept.map((a) => (
              <Story
                key={a.id}
                item={a}
                expert={experts.find((p) => p.id === a.person)!}
                lang={lang}
                base={base}
              />
            ))}
            {!chosen.length && !persons.length && !kept.length && (
              <div className="nothing">
                <BookMarked />
                <h3>{t.noSaved}</h3>
                <a href="#discover">{t.discover} →</a>
              </div>
            )}
            {!!seen.length && (
              <>
                {heading(t.recent)}
                {lessonRows(seen)}
              </>
            )}
          </>
        )}
        {page === "news" && (
          <News key={id} {...newsProps} fresh={id === "new"} />
        )}
        {page === "compare" && (
          <>
            {back("techniques", t.techniques)}
            {heading(t.compareTitle)}
            <div className="compare">
              {[0, 1].map((i) => {
                const c = cards.find((x) => x.id === pair[i]);
                return (
                  <div key={i}>
                    {comparePick(i)}
                    {c && content(c)}
                  </div>
                );
              })}
            </div>
          </>
        )}
        {page === "person" && person && profile(person)}
        {page === "read" && article && (
          <div style={styleFor(article.person)}>
            <Study
              item={article}
              expert={experts.find((p) => p.id === article.person)!}
              lang={lang}
              base={base}
              items={items}
              lesson={cards.find((c) => c.id === article.lesson)!}
              seek={route.split("/")[2]}
              save={bookmark(article.id)}
              mark={
                <button
                  className="primary"
                  onClick={() =>
                    complete(
                      done.includes(id)
                        ? done.filter((x) => x !== id)
                        : [id, ...done],
                    )
                  }
                >
                  <CheckCircle2 size={17} />
                  {done.includes(id) ? t.learned : t.mark}
                </button>
              }
            />
          </div>
        )}
        {page === "lesson" && lesson && (
          <div className="reader">
            <div className="readerTop">
              {back("person/" + lesson.person, author(lesson).name)}
              <a
                aria-label="JSON"
                href={base + "techniques/" + lesson.id + ".json"}
              >
                <FileJson2 size={18} />
              </a>
              <button
                aria-label="Copy link"
                onClick={async () => {
                  await navigator.clipboard.writeText(location.href);
                  copy(true);
                }}
              >
                {copied ? <Check size={18} /> : <Share2 size={18} />}
              </button>
              <CopyAgent
                lang={lang}
                base={base}
                person={author(lesson)}
                card={lesson}
                compact
              />
              {bookmark(lesson.id)}
            </div>
            {content(lesson)}
            <div className="readerBottom">
              <button
                className="primary"
                onClick={() =>
                  complete(
                    done.includes(id)
                      ? done.filter((x) => x !== id)
                      : [id, ...done],
                  )
                }
              >
                <CheckCircle2 size={17} />
                {done.includes(id) ? t.learned : t.mark}
              </button>
              {next ? (
                <a href={"#lesson/" + next}>
                  {t.next} <ChevronRight size={16} />
                </a>
              ) : (
                <a href="#techniques">
                  {t.techniques} <ChevronRight size={16} />
                </a>
              )}
            </div>
          </div>
        )}
        {((page === "person" && !person) ||
          (page === "lesson" && !lesson) ||
          !nav
            .concat(["person", "lesson", "latest", "compare"])
            .includes(page)) && (
          <>
            {back("discover", t.discover)}
            <h2>{t.noResults}</h2>
          </>
        )}
      </main>
      <footer className="wrap">
        <span>{t.disclaimer}</span>
        <a href={base + "llms.txt"}>
          <Code2 size={16} />
          Agent
        </a>
        <a href={base + "rss.xml"}>
          <Rss size={14} />
          RSS
        </a>
      </footer>
      <dialog
        ref={modal}
        onClose={() => request(false)}
        onClick={(e) => {
          if (e.target === modal.current) request(false);
        }}
      >
        {showRequest && <Request t={t} close={() => request(false)} />}
      </dialog>
    </>
  );
}
function Companion({ base, id }: { base: string; id: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, set] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => set(e.isIntersecting));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <span ref={ref} className="companion" aria-hidden="true">
      {visible && (
        <Sprite
          base={base}
          path={"art/" + id + ".svg"}
          width={72}
          height={48}
          alt=""
        />
      )}
    </span>
  );
}
function Level({ n }: { n: number }) {
  return (
    <span className="bars">
      {[1, 2, 3].map((i) => (
        <b key={i} style={{ height: 4 * i, opacity: i <= n ? 1 : 0.22 }} />
      ))}
    </span>
  );
}
function Request({
  t,
  close,
}: {
  t: ReturnType<typeof strings>;
  close: () => void;
}) {
  const [state, change] = useState(0);
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    change(1);
    try {
      await submit(data);
      change(2);
    } catch {
      change(3);
    }
  }
  return (
    <form onSubmit={send}>
      <div className="sectionTitle">
        <h2>{t.request}</h2>
        <button type="button" aria-label={t.close} onClick={close}>
          <X />
        </button>
      </div>
      {state === 2 ? (
        <h3 role="status">
          <Check /> {t.success}
        </h3>
      ) : (
        <>
          <label>
            {t.url}
            <input
              name="url"
              required
              type="url"
              pattern="https://.+"
              placeholder="https://"
              maxLength={2048}
            />
          </label>
          <label>
            {t.name}
            <input name="name" maxLength={100} placeholder={t.optional} />
          </label>
          <label>
            {t.reason}
            <textarea name="reason" maxLength={500} placeholder={t.optional} />
          </label>
          {state === 3 && <p role="alert">{t.failure}</p>}
          <button disabled={state === 1} className="primary">
            {state === 1 ? t.sending : t.submit}
            <ArrowRight size={18} />
          </button>
        </>
      )}
    </form>
  );
}
