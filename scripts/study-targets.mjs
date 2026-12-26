import { mkdirSync, writeFileSync } from "node:fs";
import { loadActivity } from "./activity.mjs";

const targets = loadActivity().map(({ id, url, study }) => ({
  id,
  source: url,
  transcript: study.transcript,
  video: study.video ? "https://www.youtube.com/watch?v=" + study.video : null,
}));
mkdirSync(".experz", { recursive: true });
writeFileSync(".experz/study-targets.json", JSON.stringify(targets));
