import { test } from "node:test";
import assert from "node:assert/strict";
import { schedule, venueDate } from "../src/schedule.ts";
import upcoming from "../data/upcoming.json" with { type: "json" };

const demo = {
  title: "Demo",
  date: "2027-01-20",
  timeZone: "Europe/Zurich",
  startsAt: "2027-01-20T08:30:00+01:00",
  endsAt: "2027-01-20T17:30:00+01:00",
  people: ["one", "two"],
};
const state = (iso, e = demo) => schedule([e], new Date(iso))[0]?.status;

test("calendar weeks use venue-local Monday to Sunday, including year changes", () => {
  assert.equal(state("2027-01-17T22:59:00Z"), "upcoming");
  assert.equal(state("2027-01-17T23:00:00Z"), "week");
  assert.equal(state("2027-01-19T23:00:00Z"), "today");
  assert.equal(
    state("2026-12-29T10:00:00Z", {
      ...demo,
      date: "2027-01-03",
      startsAt: undefined,
      endsAt: undefined,
    }),
    "week",
  );
});

test("only explicit intervals appear in progress; remove on end", () => {
  assert.equal(state("2027-01-20T07:30:00Z"), "ongoing");
  assert.equal(state("2027-01-20T16:29:59Z"), "ongoing");
  assert.equal(state("2027-01-20T16:30:00Z"), undefined);
  const open = { ...demo, endsAt: undefined };
  assert.equal(state("2027-01-20T10:00Z", open), "today");
  const dateOnly = { ...open, startsAt: undefined };
  assert.equal(state("2027-01-20T09:00:00Z", dateOnly), "today");
  assert.equal(state("2027-01-20T23:00:00Z", dateOnly), undefined);
  assert.equal(
    state("2027-01-20T23:00:00Z", {
      ...demo,
      endsAt: "2027-01-21T15:00:00+01:00",
    }),
    "ongoing",
  );
});

test("nearest announced card applies to each listed speaker and to discovery", () => {
  const later = {
    ...demo,
    startsAt: "2027-01-20T13:30:00+01:00",
    people: ["three"],
  };
  const events = [later, demo];
  const at = new Date("2027-01-20T09:00Z");
  assert.equal(schedule(events, at)[0].event, demo);
  assert.equal(schedule(events, at, "two")[0].event, demo);
  assert.equal(schedule(events, at, "three")[0].event, later);
  assert.deepEqual(schedule(events, at, "four"), []);
});

test("announced start times match local calendar dates and ends follow starts", () => {
  for (const e of upcoming) {
    for (const instant of [e.startsAt, e.endsAt].filter(Boolean)) {
      assert.match(instant, /(?:Z|[+-]\d\d:\d\d)$/);
      assert.ok(Number.isFinite(Date.parse(instant)));
    }
    if (e.startsAt)
      assert.equal(venueDate(new Date(e.startsAt), e.timeZone), e.date);
    if (e.endsAt) assert.ok(Date.parse(e.startsAt) < Date.parse(e.endsAt));
  }
});
