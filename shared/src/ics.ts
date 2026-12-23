import { addDaysToDateString, toKSTDateString } from "./time";
import type { EventDoc } from "./types";

function icsEscape(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

function toICSInstant(date: Date): string {
  return `${date.toISOString().replace(/[-:]/g, "").split(".")[0]}Z`;
}

function toICSDate(dateStr: string): string {
  return dateStr.replace(/-/g, "");
}

function eventToVEvent(event: EventDoc, now: Date): string {
  const lines = ["BEGIN:VEVENT", `UID:${event.id}@schedule-app`, `DTSTAMP:${toICSInstant(now)}`];

  if (event.allDay) {
    const startDateStr = toKSTDateString(event.start);
    // Stored `end` is the inclusive last day; ICS all-day DTEND is exclusive (the day after).
    const exclusiveEndDateStr = addDaysToDateString(toKSTDateString(event.end), 1);
    lines.push(`DTSTART;VALUE=DATE:${toICSDate(startDateStr)}`);
    lines.push(`DTEND;VALUE=DATE:${toICSDate(exclusiveEndDateStr)}`);
  } else {
    lines.push(`DTSTART:${toICSInstant(event.start)}`);
    lines.push(`DTEND:${toICSInstant(event.end)}`);
  }

  lines.push(`SUMMARY:${icsEscape(event.title)}`);
  if (event.memo) lines.push(`DESCRIPTION:${icsEscape(event.memo)}`);
  lines.push("END:VEVENT");
  return lines.join("\r\n");
}

/** Exports events as a standard iCalendar (.ics) document, importable into Google/Apple Calendar. */
export function eventsToICS(events: EventDoc[], now: Date = new Date()): string { // harness-allow: R3 DTSTAMP is a UTC instant, not a KST calendar-date decision
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//schedule-app//KO",
    ...events.map((e) => eventToVEvent(e, now)),
    "END:VCALENDAR",
  ];
  return `${lines.join("\r\n")}\r\n`;
}
