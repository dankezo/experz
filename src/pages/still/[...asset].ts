import { readdirSync, readFileSync } from "node:fs";
import type { APIRoute } from "astro";

// Embedded SVGs can inherit the OS setting instead of the page's motion preference.
export function getStaticPaths() {
  const assets = ["sky.svg","phone.svg","surprise.svg"];
  for (const dir of ["stories", "lessons", "art"]) {
    for (const name of readdirSync("public/" + dir)) {
      if (/^[a-z0-9-]+\.svg$/.test(name)) assets.push(dir + "/" + name);
    }
  }
  return assets.map((asset) => ({ params: { asset }, props: { asset } }));
}
export const GET: APIRoute = ({ props }) => {
  const svg = readFileSync("public/" + props.asset, "utf8")
    .replace(
      /@media\s*\(prefers-reduced-motion:\s*no-preference\)/g,
      "@media not all",
    )
    .replace(/@media\s*\(prefers-reduced-motion:\s*reduce\)/g, "@media all");
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
};
