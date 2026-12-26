import { useEffect, useState } from "react";
import { ArrowUpRight, BookOpenText } from "lucide-react";
import type { Activity } from "./News";
import { editorialLanguage, type Lang } from "./ui";

// Guides support a small inline vocabulary. URLs are checked at build time.
// React escapes the labels and plain text, including examples of HTML.
export function Inline({ text }: { text: string }) {
  const nodes = [];
  let last = 0;
  for (const match of text.matchAll(
    /\[([^\]\n]+)\]\((https:\/\/[^\s)]+|#read\/[a-z0-9-]+(?:\/\d+)?)\)|`([^`\n]+)`/g,
  )) {
    const [raw, label, href, code] = match;
    const start = match.index;
    nodes.push(text.slice(last, start));
    if (code) nodes.push(<code key={start}>{code}</code>);
    else if (href.startsWith("#read/"))
      nodes.push(
        <a key={start} href={href}>
          {label}
        </a>,
      );
    else
      nodes.push(
        <a key={start} href={href} target="_blank" rel="noreferrer">
          {label}
          <ArrowUpRight size={13} aria-hidden="true" />
        </a>,
      );
    last = start + raw.length;
  }
  return (
    <>
      {nodes}
      {text.slice(last)}
    </>
  );
}

const names = {
  vi: "Trong bài này",
  fil: "Sa artikulong ito",
  th: "ในบทความนี้",
  ja: "この記事の内容",
  ko: "이 글의 내용",
  en: "In this article",
  fr: "Dans cet article",
  es: "En este artículo",
  ru: "В этой статье",
  zh: "本文目录",
};
export function Contents({ item, lang }: { item: Activity; lang: Lang }) {
  const [active, setActive] = useState(-1);
  const guide = item.study.guide || [];
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(".studyText [data-passage]"),
    );
    let frame = 0;
    const sync = () => {
      frame = 0;
      let current = -1;
      for (const section of sections) {
        if (section.getBoundingClientRect().top > innerHeight * 0.35) break;
        current++;
      }
      setActive(current);
    };
    const track = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("resize", track);
    return () => {
      window.removeEventListener("scroll", track);
      window.removeEventListener("resize", track);
      cancelAnimationFrame(frame);
    };
  }, [item.id]);
  function jump(i: number) {
    const target = document.getElementById("passage-" + i);
    if (!target) return;
    const focus = target.querySelector("summary") ?? target;
    focus.focus({ preventScroll: true });
    target.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion:reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <div className="studyContents" role="navigation" aria-label={names[lang]}>
      <h2>
        <BookOpenText size={17} />
        {names[lang]}
      </h2>
      {guide.map(([heading], i) => (
        <button
          key={i}
          onClick={() => jump(i)}
          aria-current={active === i ? "location" : undefined}
          lang={editorialLanguage(lang)}
        >
          <span>{String(i + 1).padStart(2, "0")}</span>
          {heading.startsWith("?")
            ? editorialLanguage(lang) === "vi"
              ? "Thử áp dụng"
              : "Try it yourself"
            : heading}
        </button>
      ))}
    </div>
  );
}
