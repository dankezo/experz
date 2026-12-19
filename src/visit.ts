import {
  useState,
  useLayoutEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
} from "react";

// List state belongs to one history entry. Opening another profile, even in
// the same tab, should not inherit filters from the previous one.
type Position = { href: string; index: number; top: number; left: number };
type Filters = {
  query: string;
  topic: string;
  sort: number;
  level: string;
  tool: string;
};
type Snapshot = {
  position?: Position;
  filters?: Filters;
  parent?: string;
  fields?: Record<string, unknown>;
};
export function snapshot(): Snapshot {
  return typeof window === "undefined" ? {} : (history.state?.experz ?? {});
}
function update(extra: Snapshot) {
  history.replaceState(
    { ...history.state, experz: { ...snapshot(), ...extra } },
    "",
  );
}
export function useListField<T>(name: string, initial: T): [T, (v: T) => void] {
  const [value, set] = useState<T>(
    () => (snapshot().fields?.[name] as T) ?? initial,
  );
  return [
    value,
    (next: T) => {
      update({ fields: { ...snapshot().fields, [name]: next } });
      set(next);
    },
  ];
}

export function useResultLimit(initial: number, filters: string) {
  const [limit, show] = useListField("limit", initial);
  const last = useRef(filters);
  useLayoutEffect(() => {
    if (last.current !== filters) {
      last.current = filters;
      if (limit !== initial) show(initial);
    }
  }, [filters]);
  return [limit, show] as const;
}

export function rememberListClick(event: ReactMouseEvent, filters: Filters) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  const link = (event.target as Element).closest<HTMLAnchorElement>(
    'a[href^="#"]',
  );
  if (!link || link.target || link.hash === location.hash) return;
  const position = {
    href: link.hash,
    index: matching(link.hash).indexOf(link),
    top: link.getBoundingClientRect().top,
    left: document.querySelector(".shelf")?.scrollLeft ?? 0,
  };
  update({ filters, position });
}
function matching(hash: string) {
  return Array.from(
    document.querySelectorAll<HTMLAnchorElement>('main a[href^="#"]'),
  ).filter((a) => a.hash === hash);
}

export function noteParent(event?: HashChangeEvent) {
  if (!event || snapshot().parent || !/^#(read|original)\//.test(location.hash))
    return;
  const prev = new URL(event.oldURL).hash;
  if (/^#person\/[a-z0-9-]+(?:\/\d+)?$/.test(prev)) update({ parent: prev });
}
export function profileReturn(person: string, tab: string) {
  const parent = snapshot().parent;
  const fallback = "#person/" + person + "/" + tab;
  if (!parent || parent.split("/")[1] !== person) return { href: fallback };
  return {
    href: parent,
    onClick: (e: ReactMouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      e.preventDefault();
      history.back();
    },
  };
}

export function useListPosition(route: string) {
  useLayoutEffect(() => {
    const saved = snapshot().position;
    if (!saved || route !== (location.hash.slice(1) || "discover")) return;
    const frame = requestAnimationFrame(() => {
      const shelf = document.querySelector<HTMLElement>(".shelf");
      if (shelf) shelf.scrollTo({ left: saved.left, behavior: "instant" });
      const a = matching(saved.href)[saved.index];
      if (!a) return;
      a.focus({ preventScroll: true });
      window.scrollBy({
        top: a.getBoundingClientRect().top - saved.top,
        behavior: "instant",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [route]);
}

// An archive is fetched after the profile shell mounts.
export function usePostPosition(ready: boolean) {
  const pending = useRef(snapshot().position);
  useLayoutEffect(() => {
    const saved = pending.current;
    if (!saved || !ready) return;
    pending.current = undefined;
    const a = matching(saved.href)[saved.index];
    if (!a) return;
    a.focus({ preventScroll: true });
    window.scrollBy({
      top: a.getBoundingClientRect().top - saved.top,
      behavior: "instant",
    });
  }, [ready]);
}
