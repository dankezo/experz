import type { Root, RootContent } from "hast";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function SourceMarkdown({
  url,
  text,
  translations,
}: {
  url: string;
  text: string;
  translations?: Map<string, string>;
}) {
  // Keep translated text literal and preserve links, list structure and code.
  const localize = () => (tree: Root) => {
    function translate(node: Root | RootContent) {
      if (node.type === "element" && ["code", "pre"].includes(node.tagName))
        return;
      if (node.type === "text") {
        const phrase = node.value.trim(),
          translated = translations?.get(phrase);
        if (translated)
          node.value = node.value.replace(phrase, () => translated);
      }
      if ("children" in node) node.children.forEach(translate);
    }
    translate(tree);
  };
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={translations ? [localize] : []}
      skipHtml
      urlTransform={(v) => {
        try {
          const link = new URL(v, url);
          return link.protocol === "https:" ? link.href : "";
        } catch {
          return "";
        }
      }}
      components={{
        h1: ({ children }) => <h2>{children}</h2>,
        a: ({ children, href }) =>
          href ? (
            <a href={href} target="_blank" rel="noreferrer">
              {children}
            </a>
          ) : (
            <>{children}</>
          ),
        img: ({ alt, src }) =>
          typeof src === "string" && src ? (
            <a href={src} target="_blank" rel="noreferrer">
              {alt || "↗"}
            </a>
          ) : null,
      }}
    >
      {text}
    </Markdown>
  );
}
