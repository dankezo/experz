import { postFiles } from "../../../../scripts/posts.mjs";
import type { APIRoute } from "astro";
export function getStaticPaths() {
  return postFiles().map(({ person, part, body }) => ({
    params: { person, part },
    props: { body },
  }));
}
export const GET: APIRoute = ({ props }) => Response.json(props.body);
