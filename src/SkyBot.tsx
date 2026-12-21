import { useEffect, useRef, useState } from "react";
import { Sprite } from "./Sprite";
import type { Lang } from "./ui";
import facts from "../data/facts.json";
import { Volume2 } from "lucide-react";
const label = {
  vi: "Khám phá một điều bất ngờ",
  fil: "Magpakita ng trivia",
  th: "ดูเกร็ดน่ารู้",
  ja: "意外な豆知識を見る",
  ko: "흥미로운 사실 보기",
  en: "Show a surprising fact",
  zh: "看看趣闻",
  fr: "Découvrir une anecdote",
  es: "Ver una curiosidad",
  ru: "Показать интересный факт",
};
export function SkyBot({ base, lang }: { base: string; lang: Lang }) {
  const [index, select] = useState(-1);
  const [open, show] = useState(false);
  const [pause, hold] = useState(false);
  const [voice, enable] = useState(false);
  useEffect(() => {
    enable("speechSynthesis" in window && "SpeechSynthesisUtterance" in window);
  }, []);
  const sayWow = () => {
    if (window.speechSynthesis.speaking) return;
    const sound = new SpeechSynthesisUtterance("Wow!");
    sound.lang = "en-US";
    sound.pitch = 1.6;
    sound.rate = 0.91;
    sound.volume = 0.65;
    window.speechSynthesis.speak(sound);
  };
  const box = useRef<HTMLDivElement>(null);
  const next = () => {
    const start = Math.floor(Math.random() * facts.length);
    select((i) => (i < 0 ? start : (i + 1) % facts.length));
    show(true);
  };
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (pause) return;
    let timer: number;
    const schedule = () => {
      clearTimeout(timer);
      if (document.hidden || motion.matches) return;
      timer = window.setTimeout(
        () => {
          if (open) show(false);
          else if (
            box.current &&
            box.current.getBoundingClientRect().bottom > 50 &&
            !document.querySelector("dialog[open]") &&
            !document.activeElement?.matches("input,textarea,select")
          )
            next();
          else schedule();
        },
        open ? 7700 : index < 0 ? 4300 : 19500,
      );
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, [open, pause, index]);
  const fact = facts[index];
  return (
    <div
      className={"skyFriend" + (open ? " surprised" : "")}
      ref={box}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse" && open) hold(true);
      }}
      onPointerLeave={() => hold(false)}
      onFocus={() => hold(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) hold(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") show(false);
      }}
    >
      <button
        type="button"
        className="skyActor"
        aria-label={label[lang]}
        aria-expanded={open}
        onClick={() => {
          if (open) show(false);
          else next();
        }}
      >
        <Sprite
          base={base}
          path={open ? "surprise.svg" : "phone.svg"}
          width={216}
          height={152}
          alt=""
        />
      </button>
      {open && fact && (
        <div className="skyFact">
          {voice ? (
            <button
              type="button"
              lang="en"
              aria-label="Play Wow!"
              onClick={sayWow}
            >
              <b>Wow!</b> <Volume2 size={14} />
            </button>
          ) : (
            <b lang="en">Wow!</b>
          )}{" "}
          <a lang={lang} href={"#person/" + fact.person + "/8"}>
            {fact[lang]} <span aria-hidden="true">↗</span>
          </a>
        </div>
      )}
    </div>
  );
}
