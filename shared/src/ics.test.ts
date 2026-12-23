import { describe, expect, it } from "vitest";
import { eventsToICS } from "./ics";
import { kstWallTimeToInstant } from "./time";
import type { EventDoc } from "./types";

const NOW = new Date("2026-12-24T00:00:00Z");

function baseEvent(overrides: Partial<EventDoc>): EventDoc {
  return {
    id: "evt1",
    title: "제목",
    category: "personal",
    allDay: true,
    start: kstWallTimeToInstant("2026-12-24", "00:00"),
    end: kstWallTimeToInstant("2026-12-24", "00:00"),
    memo: "",
    trackDday: false,
    recurrence: null,
    recurrenceId: null,
    deletedAt: null,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

describe("eventsToICS", () => {
  it("wraps events in a VCALENDAR document", () => {
    const ics = eventsToICS([], NOW);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("VERSION:2.0");
    expect(ics).toContain("END:VCALENDAR");
  });

  it("uses an exclusive DTEND the day after a single-day all-day event", () => {
    const ics = eventsToICS([baseEvent({})], NOW);
    expect(ics).toContain("DTSTART;VALUE=DATE:20261224");
    expect(ics).toContain("DTEND;VALUE=DATE:20261225");
  });

  it("uses an exclusive DTEND the day after a multi-day (1박2일) event's inclusive last day", () => {
    const event = baseEvent({
      start: kstWallTimeToInstant("2026-12-24", "00:00"),
      end: kstWallTimeToInstant("2026-12-25", "00:00"), // inclusive last day = Dec 25
    });
    const ics = eventsToICS([event], NOW);
    expect(ics).toContain("DTSTART;VALUE=DATE:20261224");
    expect(ics).toContain("DTEND;VALUE=DATE:20261226");
  });

  it("formats a timed event's DTSTART/DTEND as UTC instants", () => {
    const event = baseEvent({
      allDay: false,
      start: kstWallTimeToInstant("2026-12-24", "14:00"),
      end: kstWallTimeToInstant("2026-12-24", "15:30"),
    });
    const ics = eventsToICS([event], NOW);
    expect(ics).toContain("DTSTART:20261224T050000Z");
    expect(ics).toContain("DTEND:20261224T063000Z");
  });

  it("escapes commas, semicolons, and newlines in title and memo", () => {
    const event = baseEvent({ title: "회의, 준비;필요", memo: "줄바꿈\n포함" });
    const ics = eventsToICS([event], NOW);
    expect(ics).toContain("SUMMARY:회의\\, 준비\\;필요");
    expect(ics).toContain("DESCRIPTION:줄바꿈\\n포함");
  });

  it("omits DESCRIPTION when memo is empty", () => {
    const ics = eventsToICS([baseEvent({ memo: "" })], NOW);
    expect(ics).not.toContain("DESCRIPTION");
  });

  it("emits one VEVENT per event", () => {
    const ics = eventsToICS([baseEvent({ id: "a" }), baseEvent({ id: "b" })], NOW);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(ics).toContain("UID:a@schedule-app");
    expect(ics).toContain("UID:b@schedule-app");
  });
});
