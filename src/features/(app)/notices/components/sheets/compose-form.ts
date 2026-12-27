import {
  BODY_MAX,
  DUES_BUCKETS,
  TITLE_MAX,
  type Detail,
  type Group,
  type Template,
} from "@/lib/mock/notices-shared";

import type { NoticeInput } from "../../schemas/notice.schema";

export const blank = (dues: string | null, canDues: boolean): NoticeInput => ({
  en: { title: "", body: "" },
  ur: { title: "", body: "" },
  category: dues ? "fees" : "general",
  priority: "normal",
  pinned: false,
  groups: dues ? ["parents"] : [],
  scope: "school",
  sections: [],
  duesDays:
    dues && canDues && dues in DUES_BUCKETS ? DUES_BUCKETS[dues]! : null,
  expiresOn: "",
  mode: "draft",
  date: "",
  time: "09:00",
});

export function fromDetail(d: Detail): NoticeInput {
  const later = d.status === "scheduled";
  return {
    en: { title: d.title.en, body: d.body.en },
    ur: { title: d.title.ur, body: d.body.ur },
    category: d.category,
    priority: d.priority,
    pinned: d.pinned,
    groups: d.audience.groups,
    scope: d.audience.scope,
    sections: d.audience.sections,
    duesDays: d.audience.duesDays,
    expiresOn: d.expiresOn ?? "",
    // A published notice stays as it is: only its text can change.
    mode: d.status === "draft" ? "draft" : later ? "later" : "now",
    date: later && d.publishAt ? d.publishAt.slice(0, 10) : "",
    time: later && d.publishAt ? d.publishAt.slice(11, 16) : "09:00",
  };
}

export const fromTemplate = (
  tpl: Template,
  base: NoticeInput,
): NoticeInput => ({
  ...base,
  en: { title: tpl.title.en, body: tpl.body.en },
  ur: { title: tpl.title.ur, body: tpl.body.ur },
  category: tpl.category,
  priority: tpl.priority,
  groups: tpl.groups as Group[],
});

/** Problems with the form as it stands, as keys of "Notices.errors". Empty means it can be saved. */
export function problems(
  v: NoticeInput,
  reach: number | null,
  now: string | null,
  locked: boolean,
): string[] {
  const out: string[] = [];
  const has = (l: "en" | "ur") => v[l].title.trim() && v[l].body.trim();
  if (!has("en") && !has("ur")) out.push("noLanguage");
  for (const l of ["en", "ur"] as const) {
    if (v[l].title.length > TITLE_MAX || v[l].body.length > BODY_MAX)
      out.push("tooLong");
    if (!!v[l].title.trim() !== !!v[l].body.trim()) out.push("incomplete");
  }
  if (locked) return [...new Set(out)];
  if (v.groups.length === 0) out.push("noAudience");
  if (v.scope === "sections" && v.sections.length === 0) out.push("noSections");
  if (v.mode === "later") {
    const at = v.date ? `${v.date}T${v.time || "09:00"}:00+05:00` : null;
    if (!at || (now && Date.parse(at) <= Date.parse(now)))
      out.push("pastSchedule");
    if (at && v.expiresOn && v.expiresOn <= v.date) out.push("badExpiry");
  } else if (v.expiresOn && now && v.expiresOn <= now.slice(0, 10))
    out.push("badExpiry");
  if (v.pinned && !v.expiresOn) out.push("pinNeedsExpiry");
  if (v.mode !== "draft" && reach === 0 && v.groups.length > 0)
    out.push("noReach");
  return [...new Set(out)];
}
