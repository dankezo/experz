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
  Route,
  Search,
  SlidersHorizontal,
  X,
  GitCompareArrows,
  FileJson2,
  CheckCircle2,
  Radio,
  Terminal,
  ExternalLink,
  SquareDashedMousePointer,
  BrainCircuit,
  Wrench,
  Bot,
  Cpu,
  Clock,
  Share2,
  Rss,
  BookMarked,
  Code2,
} from "lucide-react";
import {
  locales,
  strings,
  accent,
  routes,
  routeTitles,
  type Person,
  type Lesson,
  type Lang,
  type Link,
} from "./ui";
import { submit } from "./send";

type Props = { experts: Person[]; cards: Lesson[]; lang: Lang; base: string };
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
const nav = ["discover", "techniques", "paths", "saved"];
const icons = [Compass, Layers3, Route, Bookmark];
const topics = ["AI Agents", "Deep Learning", "Engineering"];
const topicIcons = [LayoutGrid, Bot, BrainCircuit, Wrench];
const external = { target: "_blank", rel: "noreferrer noopener" };
export default function App({ experts, cards, lang, base }: Props) {
  const t = strings(lang);
  const navNames = [t.discover, t.techniques, t.paths, t.saved],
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
      setRoute(next);
      reset();
      copy(false);
      window.scrollTo(0, 0);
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
      (lesson?.title ||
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
              {art(p)}
              <div className="identity">
                {companion(p)}
                <h2>{p.name}</h2>
                <p>{p.role}</p>
                <div className="stat">
                  <span className="tag">{p.topics[0]}</span>
                  <span>
                    <BookOpen size={14} />
                    {cards.filter((c) => c.person === p.id).length}
                  </span>
                </div>
              </div>
            </a>
            {bookmark(p.id)}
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
        placeholder={t.query}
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
  const plist = experts.filter(
    (p) =>
      (!topic || p.topics.includes(topic)) &&
      (match(query, [p.name, p.role, ...p.topics]) ||
        filtered.some((c) => c.person === p.id)),
  );
  if (sort === 1) plist.sort((a, b) => byName(a.name, b.name));
  if (sort === 2)
    plist.sort(
      (a, b) =>
        latest.findIndex((c) => c.person === a.id) -
        latest.findIndex((c) => c.person === b.id),
    );
  function lessonRows(list: Lesson[], numbered = false) {
    return (
      <div className="rows">
        {list.map((c, i) => (
          <article key={c.id} className="row" style={styleFor(c.person)}>
            <a href={"#lesson/" + c.id}>
              {numbered ? (
                <b className={"num " + (done.includes(c.id) ? "checked" : "")}>
                  {done.includes(c.id) ? (
                    <Check />
                  ) : (
                    String(i + 1).padStart(2, "0")
                  )}
                </b>
              ) : (
                art(author(c))
              )}
              <div>
                <small>
                  {author(c).name} <i /> {c.topic}
                </small>
                <h3>{c.title}</h3>
                <p>{c.summary}</p>
              </div>
              <span className="level">
                <Level n={c.level} />
                {levels[c.level - 1]}
              </span>
            </a>
            {bookmark(c.id)}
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
            <a {...external} key={l.url} href={l.url}>
              {l.label} <ArrowUpRight size={15} />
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
        <h1>{c.title}</h1>
        <p>{c.summary}</p>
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
    return (
      <section style={styleFor(p.id)}>
        {back("discover", t.discover)}
        <div className="profile">
          {art(p)}
          <div>
            <small>{p.topics.join(" / ")}</small>
            <h1>
              {p.name} {bookmark(p.id)}
            </h1>
            <b>{p.role}</b>
            <p>{p.bio}</p>
            {links(p.links)}
          </div>
        </div>
        <div className="tabs">
          {[...[t.overview, t.tree, t.feed, t.links, t.sources], "Agent"].map(
            (x, i) => (
              <a
                key={x}
                href={"#person/" + p.id + "/" + i}
                className={Number(tab) === i ? "active" : ""}
              >
                {x}
              </a>
            ),
          )}
        </div>
        {tab === "0" && (
          <>
            {heading(
              t.techniques,
              <a href={"#person/" + p.id + "/1"}>
                {t.tree} <ArrowRight size={16} />
              </a>,
            )}
            {lessonRows(all)}
          </>
        )}
        {tab === "1" && (
          <>
            {heading(
              t.tree,
              <small>
                {all.filter((c) => done.includes(c.id)).length} / {all.length}
              </small>,
            )}
            {lessonRows(tree, true)}
          </>
        )}
        {tab === "2" && lessonRows(latest.filter((c) => c.person === p.id))}
        {tab === "3" && links(all.flatMap((c) => c.tools))}
        {tab === "4" &&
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
    routes
      .find((path) => path.includes(lesson.id))
      ?.find((x, i, path) => i === path.indexOf(lesson.id) + 1);
  const tile = (c: Lesson) => (
    <article key={c.id} className="tile" style={styleFor(c.person)}>
      <a href={"#lesson/" + c.id}>
        <small>
          <span className="light" />
          {author(c).name}
        </small>
        <h3>{c.title}</h3>
        <p>{c.summary}</p>
        <div className="stamp">
          <span>
            <Clock size={13} />
            {c.updated.split("-").reverse().join("/")}
          </span>
          <ArrowUpRight size={17} />
        </div>
      </a>
    </article>
  );
  const featured = latest
    .filter((c, i) => latest.findIndex((x) => x.person === c.person) === i)
    .slice(0, 3);
  return (
    <>
      {header}
      {page === "discover" && (
        <section
          className="hero"
          style={{ "--city": "url(" + base + "city.png)" } as CSSProperties}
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
      <main className={"wrap " + page}>
        {page === "discover" && (
          <>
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
                {filtered.length > 0 && (
                  <>
                    {heading(t.techniques)}
                    {lessonRows(filtered)}
                  </>
                )}
              </>
            ) : (
              <>
                <div className="sectionTitle">
                  <h2>
                    <Radio size={22} />
                    {t.latest}
                  </h2>
                  <a href="#latest">
                    {t.seeAll}
                    <ArrowRight size={16} />
                  </a>
                </div>
                <div className="tiles">{featured.map(tile)}</div>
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
            {!chosen.length && !persons.length && (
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
        {page === "paths" && (
          <>
            {heading(t.paths)}
            {routes.map((path, i) => {
              const list = path
                .map((key) => cards.find((c) => c.id === key))
                .filter(Boolean) as Lesson[];
              return (
                <details className="path" key={i} open={i === 0}>
                  <summary>
                    <b>0{i + 1}</b>
                    {routeTitles[lang][i]}
                    <small>
                      {list.filter((c) => done.includes(c.id)).length} /{" "}
                      {list.length}
                    </small>
                    <ChevronDown size={17} />
                  </summary>
                  {lessonRows(list, true)}
                </details>
              );
            })}
          </>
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
                <a href="#paths">
                  {t.paths} <ChevronRight size={16} />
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
        <img src={base + "art/" + id + ".svg"} width={72} height={48} alt="" />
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
