import {
  rememberListClick,
  snapshot,
  useListPosition,
  noteParent,
} from "./visit";
import { useBulletin } from "./bulletin";
import { Posts } from "./Posts";
import { PeopleShelf } from "./PeopleShelf";
import { EventSpotlight } from "./EventCalendar";
import {
  archiveFor,
  archiveTerms,
  ArchiveMatches,
  ArchiveReader,
  Library,
  libraryCount,
  Events,
  eventLabels,
  ProfileLinks,
} from "./Library";
import { AgentUpdates } from "./AgentUpdates";
import { SkyBot } from "./SkyBot";
import { SourceReader } from "./SourceReader";
import { Sprite, Thumbnail } from "./Sprite";
import examples from "../data/english/examples.json";
import readings from "../data/lesson-reads.json";
import { depth, Guide, Study, Journey, LessonVideo, videoFrom } from "./Depth";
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
  MessagesSquare,
  CalendarDays,
  UserRound,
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
  ExternalLink,
  SquareDashedMousePointer,
  BrainCircuit,
  Wrench,
  Bot,
  Cpu,
  ShieldCheck,
  Atom,
  KeyRound,
  ChartNoAxesCombined,
  Landmark,
  CandlestickChart,
  Sigma,
  PenTool,
  BriefcaseBusiness,
  Megaphone,
  HeartPulse,
  Stethoscope,
  Share2,
  Rss,
  BookMarked,
  Code2,
} from "lucide-react";
import {
  locales,
  localePath,
  rssFeed,
  editorialLanguage,
  editorialBadge,
  strings,
  accent,
  type Person,
  type Lesson,
  type Lang,
  type Link,
} from "./ui";
import { fieldName, fieldTerms } from "./fields";
import { submit } from "./send";

import {
  Ticker,
  CopyAgent,
  News,
  Story,
  words,
  coverageLabels,
  type Activity,
} from "./News";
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
  if (!terms.length) return content.includes(clean(q.trim()));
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
  const words = new Set(content.match(/[\p{L}\p{N}]+/gu));
  return (
    core.length > 0 &&
    core.filter(
      (term) => words.has(term) || (term.length >= 4 && content.includes(term)),
    ).length >= Math.ceil(core.length * 0.7)
  );
};
const styleFor = (id: string) =>
  ({ "--accent": accent[id] || "#c1ff71" }) as CSSProperties;
const uniq = <T,>(items: T[]) => [...new Set(items)];
const nav = ["discover", "techniques", "news", "saved"];
const icons = [Compass, Layers3, Flame, Bookmark];
const topics = [
  "AI Agents",
  "Finance",
  "Cybersecurity",
  "Business",
  "Medicine",
  "Marketing",
  "Economics",
  "Markets",
  "Quant Finance",
  "UX Design",
  "Quantum Computing",
  "Cryptography",
  "Public Health",
  "Deep Learning",
  "Engineering",
];
const topicIcons = [
  Bot,
  ChartNoAxesCombined,
  ShieldCheck,
  BriefcaseBusiness,
  Stethoscope,
  Megaphone,
  Landmark,
  CandlestickChart,
  Sigma,
  PenTool,
  Atom,
  KeyRound,
  HeartPulse,
  BrainCircuit,
  Wrench,
];
const external = { target: "_blank", rel: "noreferrer noopener" };
export default function App({ experts, cards, lang, base, items }: Props) {
  const t = strings(lang),
    w = words(lang);
  const navNames = [t.discover, t.techniques, t.news, t.saved],
    sortNames = [t.featured, t.byName, t.newest],
    levels = [t.easy, t.medium, t.advanced];
  const [route, setRoute] = useState("discover");
  // The server sends the discovery form before the browser restores the route.
  // Only accept input once the initial filter reset and React handlers are ready.
  const [ready, setReady] = useState(false);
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
  useListPosition(route);
  const archive = archiveFor(lang);
  const original = archive.find((a) => a.id === id);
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
    const go = (event?: HashChangeEvent) => {
      noteParent(event);
      const next = location.hash.slice(1) || "discover";
      setRoute(next === "paths" ? "news" : next);
      copy(false);
      const saved = snapshot();
      if (saved.filters && saved.position) {
        const { query, topic, sort, level, tool } = saved.filters;
        setQuery(query);
        filter(topic);
        order(sort);
        setLevel(level);
        setTool(tool);
        return;
      }
      reset();
      if (
        event &&
        next.startsWith("person/") &&
        new URL(event.oldURL).hash.split("/").slice(0, 2).join("/") ===
          "#" + next.split("/").slice(0, 2).join("/")
      )
        return;
      if (
        (next.startsWith("read/") || next.startsWith("original/")) &&
        next.split("/").length > 2
      ) {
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
    setReady(true);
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
        original?.title ||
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
                  <span className="tag">{fieldName(p.topics[0], lang)}</span>
                  <span>
                    <BookOpen size={14} />
                    {libraryCount(p.id, items, cards)}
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
    page === "discover" || page === "person" || page === "original"
      ? 0
      : page === "lesson"
        ? 1
        : page === "read"
          ? 2
          : nav.indexOf(page);
  const fields = uniq([...topics, ...experts.map((p) => p.topics[0])]);
  const toolbar = (
    <div className="view">
      <label>
        <SlidersHorizontal size={15} />
        {sortNames[sort]}
        <ChevronDown size={14} />
        <select
          disabled={!ready}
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
        disabled={!ready}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={page === "person" ? t.search : t.query}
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
        ...fieldTerms(c.topic),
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
            ...(a.study.guide || []).flat(),
            a.study.example,
            ...a.study.chapters.flatMap((c) => [c.title, c.note]),
          ]) &&
          (!topic ||
            experts.find((p) => p.id === a.person)?.topics.includes(topic)),
      )
    : [];
  const archiveHits =
    page === "discover" && query.trim()
      ? archive.filter(
          (a) =>
            (!topic ||
              experts.find((p) => p.id === a.person)?.topics.includes(topic)) &&
            match(query, archiveTerms(a)),
        )
      : [];
  const plist = experts.filter(
    (p) =>
      (!topic || p.topics.includes(topic)) &&
      (match(query, [
        p.name,
        p.role,
        ...p.topics.flatMap(fieldTerms),
        ...(p.life?.events.map((e) => e.title) ?? []),
      ]) ||
        filtered.some((c) => c.person === p.id) ||
        results.some((a) => a.person === p.id) ||
        archiveHits.some((a) => a.person === p.id)),
  );
  if (sort === 0 && query.trim()) {
    const direct = (p: Person) =>
      Number(match(query, [p.name, p.role, ...p.topics.flatMap(fieldTerms)]));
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
              <Thumbnail
                video={videoFrom(c.source.url)?.id}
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
                  <i /> {fieldName(c.topic, lang)}
                </small>
                <h3>
                  {done.includes(c.id) && <CheckCircle2 size={15} />} {c.title}
                </h3>
                <p lang={c.locale}>{c.summary}</p>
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
        disabled={!ready}
        aria-label={title}
        value={value}
        onChange={(e) => action(e.target.value)}
      >
        <option value="">{page === "discover" ? t.all : title}</option>
        {values.map((v) => (
          <option key={v} value={v}>
            {isLevel
              ? levels[Number(v) - 1]
              : title === t.topic
                ? fieldName(v, lang)
                : v}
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
    const pairing = readings[c.id as keyof typeof readings];
    const related = items.find(
      (a) => a.id === pairing.read && a.person === c.person,
    );
    const comparing = page === "compare";
    const practice = (
      <>
        <h3>{t.steps}</h3>
        <ol>
          {c.steps.map((s, i) => (
            <li lang={c.locale} key={i}>
              {s}
            </li>
          ))}
        </ol>
        <h3>{t.limits}</h3>
        <p lang={c.locale}>{c.limit}</p>
        <div className="exercise">
          <h3>
            <SquareDashedMousePointer size={18} />
            {t.exercise}
          </h3>
          <span lang={c.locale}>{c.exercise}</span>
        </div>
        {links(c.tools)}
        <h3>{t.sources}</h3>
        {evidence(c)}
      </>
    );
    return (
      <div className="content" style={styleFor(c.person)}>
        <small>
          {author(c).name} <i /> {fieldName(c.topic, lang)} <i />{" "}
          {levels[c.level - 1]} <i /> {t.single}
          {c.locale !== lang && " · " + c.locale.toUpperCase()}
        </small>
        <h1 lang={c.locale}>{c.title}</h1>
        {comparing ? (
          <>
            <Sprite
              base={base}
              className="lessonHero"
              width={432}
              height={288}
              path={"lessons/" + c.id + ".svg"}
              alt=""
            />
            <p lang={c.locale}>{c.summary}</p>
            <CopyAgent lang={lang} base={base} person={author(c)} card={c} />
            {practice}
          </>
        ) : (
          <div className="lessonColumns">
            <article>
              <p className="lessonLead">{c.summary}</p>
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
              <section className="editorial">
                <small>
                  EXPERZ　/　{depth(lang)[4]}
                  {editorialBadge(lang)}
                </small>
                <p lang={editorialLanguage(lang)}>
                  {lang === "vi"
                    ? pairing.vi
                    : examples[c.id as keyof typeof examples]}
                </p>
                {related && (
                  <>
                    <a className="lessonCompanion" href={"#read/" + related.id}>
                      <span>
                        {lang === "vi" ? related.headline : related.title}
                      </span>
                      <ArrowRight size={16} />
                    </a>
                    <Guide item={related} lang={lang} />
                  </>
                )}
              </section>
            </article>
            <aside className="lessonChecklist">{practice}</aside>
          </div>
        )}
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
      feed = items.filter((a) => a.person === p.id);
    const names = [
      ...(lang === "fil"
        ? ["Aral", "Post"]
        : lang === "th"
          ? ["เรียนรู้", "โพสต์"]
          : lang === "ja"
            ? ["学び", "投稿"]
            : lang === "ko"
              ? ["학습", "게시물"]
              : ["Learn", "Posts"]),
      depth(lang)[0],
      eventLabels[lang][0],
    ];
    return (
      <section style={styleFor(p.id)}>
        {back("discover", t.discover)}
        <div
          className={"profileLayout" + (tab === "10" ? " readingPosts" : "")}
        >
          <div className="profileSide">
            <div className="profile">
              <div className="portrait">
                {art(p)}
                <span className="scan" aria-hidden="true" />
              </div>
              <div>
                <small>
                  {p.topics.map((key) => fieldName(key, lang)).join(" / ")}
                </small>
                <h1>
                  {p.name} {bookmark(p.id)}
                </h1>
                <b>{p.role}</b>
              </div>
              <div className="profileIntro">
                <p lang={p.bioLang}>
                  {p.bioLang !== lang && <span>EN · </span>}
                  {p.bio}
                </p>

                <div className="bioLinks">
                  <CopyAgent lang={lang} base={base} person={p} lessons={all} />
                  <ProfileLinks
                    list={[
                      ...p.links,
                      ...all.flatMap((c) => c.tools),
                      ...feed.flatMap((a) => a.resources || []),
                    ]}
                    lang={lang}
                  />
                </div>
              </div>
            </div>

            <EventSpotlight lang={lang} experts={[p]} person={p.id} />
          </div>
          <div className="profileBody">
            <div className="tabs">
              {[1, 10, 8, 9].map((n, i) => {
                const Icon = [
                  BookOpen,
                  MessagesSquare,
                  UserRound,
                  CalendarDays,
                ][i];
                const current =
                  n === 1 ? !["10", "8", "9"].includes(tab) : tab === String(n);
                return (
                  <a
                    key={n}
                    href={"#person/" + p.id + "/" + n}
                    aria-current={current ? "page" : undefined}
                    className={current ? "active" : ""}
                  >
                    <Icon size={16} />
                    {names[i]}
                  </a>
                );
              })}
            </div>
            {tab === "10" ? (
              <Posts
                key={p.id}
                person={p}
                lang={lang}
                base={base}
                query={query}
                search={searchBox}
                match={match}
              />
            ) : tab === "9" ? (
              <Events p={p} feed={feed} base={base} lang={lang} />
            ) : tab === "8" ? (
              <>
                {p.stats && (
                  <div
                    className="profileIndex"
                    role="navigation"
                    aria-label={p.name}
                  >
                    <a href={"#person/" + p.id + "/1"}>
                      <BookOpen size={16} />
                      {names[0]} <b>{libraryCount(p.id, items, cards)}</b>
                    </a>
                    {!!p.stats.posts && (
                      <a href={"#person/" + p.id + "/10"}>
                        <MessagesSquare size={16} />
                        {names[1]} <b>{p.stats.posts}</b>
                      </a>
                    )}
                    {!!p.stats.press_365d && (
                      <a href={"#news/press/" + p.id}>
                        <Rss size={16} />
                        {coverageLabels[lang][0]} <b>{p.stats.press_365d}</b>
                      </a>
                    )}
                    {!!p.stats.appearances && (
                      <a href={"#person/" + p.id + "/9"}>
                        <CalendarDays size={16} />
                        {names[3]} <b>{p.stats.appearances}</b>
                      </a>
                    )}
                  </div>
                )}
                <Journey full expert={p} items={items} lang={lang} />
              </>
            ) : (
              <Library
                key={tab}
                p={p}
                lang={lang}
                base={base}
                query={query}
                search={searchBox}
                match={match}
                cards={all}
                feed={feed}
                rows={lessonRows}
                tab={tab}
                empty={nothing}
              />
            )}
          </div>
        </div>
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
              disabled={!ready}
              aria-label={locales[lang]}
              value={lang}
              onChange={(e) => {
                const l = e.target.value as Lang;
                location.assign(
                  base + localePath(l) + location.search + location.hash,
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
  const bulletin = useBulletin(
    page === "news" ? "bulletin" : page === "discover" ? "headlines" : "",
    base,
  );
  const newsProps = { items, lang, base, experts, bulletin };
  return (
    <>
      <div className="nightScene" aria-hidden="true">
        <div className="skyLights" />
        <div className="skyPixels" />
        <div className="skyline" />
      </div>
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
              {t.verb}
              {lang === "th" || lang === "zh" || lang === "ja" ? "" : " "}
              <em>{t.experts}</em>
              <span className="sparkle" aria-hidden="true">
                ✦
              </span>
            </h1>
            {searchBox}
            <AgentUpdates lang={lang} />
          </div>
          <SkyBot base={base} lang={lang} />
        </section>
      )}
      <main
        key={
          page === "read" || page === "person" || page === "original"
            ? page + id
            : route
        }
        className={"wrap " + page}
        onClick={(e) => {
          if (
            [
              "discover",
              "person",
              "techniques",
              "saved",
              "news",
              "latest",
            ].includes(page)
          )
            rememberListClick(e, { query, topic, sort, level, tool });
        }}
      >
        {page === "discover" && (
          <>
            {!query && !topic && (
              <div className="bulletins">
                <Ticker {...newsProps} />
                <EventSpotlight lang={lang} experts={experts} />
              </div>
            )}
            <PeopleShelf
              lang={lang}
              viewKey={JSON.stringify([grid, sort, query, topic])}
              filters={
                <>
                  <div className="fieldPicker">
                    <label>
                      <LayoutGrid size={16} />
                      <span>{topic ? fieldName(topic, lang) : t.all}</span>
                      <small>{plist.length}</small>
                      <ChevronDown size={14} />
                      {selection(t.topic, fields, topic, filter)}
                    </label>
                    {topic && (
                      <button
                        type="button"
                        aria-label={t.clear}
                        onClick={() => filter("")}
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                  <div className="pills">
                    {fields.map((x, i) => {
                      const Icon = topicIcons[i] || Cpu;
                      return (
                        <button
                          key={x}
                          aria-pressed={topic === x}
                          className={topic === x ? "selected" : ""}
                          onClick={() => filter(topic === x ? "" : x)}
                        >
                          <Icon size={16} />
                          {fieldName(x, lang)}
                        </button>
                      );
                    })}
                  </div>
                  {toolbar}
                </>
              }
            >
              {plist.length ? peopleGrid(plist) : nothing}
            </PeopleShelf>
            {query || topic ? (
              <>
                {!!archiveHits.length && (
                  <ArchiveMatches
                    key={query + ":" + topic}
                    results={archiveHits}
                    query={query}
                    match={match}
                    lang={lang}
                    experts={experts}
                  />
                )}
                {results.length > 0 && (
                  <>
                    {heading(t.feed)}
                    <div className="stream">
                      {results.map((item) => (
                        <Story
                          key={item.id}
                          hits={
                            query.trim()
                              ? item.study.chapters.filter((c) =>
                                  match(query, [c.title, c.note]),
                                )
                              : []
                          }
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
              <a href={base + rssFeed("rss", lang)}>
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
          <News
            key={route}
            {...newsProps}
            focus={id === "press" ? "press/" + tab : id}
          />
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
        {page === "original" && original && (
          <div style={styleFor(original.person)}>
            <ArchiveReader
              key={original.id}
              entry={original}
              base={base}
              offset={route.split("/")[2]}
              p={experts.find((p) => p.id === original.person)!}
              lang={lang}
            />
          </div>
        )}
        {(page === "read" || page === "original") && article && (
          <div style={styleFor(article.person)}>
            <Study
              item={article}
              expert={experts.find((p) => p.id === article.person)!}
              lang={lang}
              base={base}
              items={items}
              lesson={cards.find((c) => c.id === article.lesson)}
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
          (page === "read" && !article) ||
          (page === "original" && !original && !article) ||
          (page === "lesson" && !lesson) ||
          !nav
            .concat([
              "person",
              "lesson",
              "latest",
              "compare",
              "read",
              "original",
            ])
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
        <a href={base + rssFeed("rss", lang)}>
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
