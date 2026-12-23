// Types and rules of the notice board. No imports from the school model, so the browser can use them.
// The API replaces notices.ts; see docs/mock-contract-notices.md.

export const CATEGORIES = [
  "general",
  "holiday",
  "exam",
  "fees",
  "event",
  "meeting",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const PRIORITIES = ["normal", "important"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const GROUPS = ["parents", "students", "teachers", "staff"] as const;
export type Group = (typeof GROUPS)[number];

export const STATUSES = [
  "draft",
  "scheduled",
  "published",
  "expired",
  "archived",
] as const;
export type Status = (typeof STATUSES)[number];

export const VIEWS = ["notices"] as const;

/** A parent group's read rate under this is "low". */
export const LOW_READ_RATE = 0.6;
/** An important notice this many hours old and still under-read needs attention. */
export const UNDER_READ_HOURS = 48;
/** A draft older than this many days is stale. */
export const STALE_DRAFT_DAYS = 7;
/** A notice scheduled within this many hours is flagged. */
export const SCHEDULE_WARN_HOURS = 24;
export const TITLE_MAX = 120;
export const BODY_MAX = 2000;
export const PAGE_SIZES = [10, 25, 50] as const;
export const SORTS = ["ref", "title", "date", "reach", "read"] as const;
export type Sort = (typeof SORTS)[number];
/** Parents whose oldest unpaid invoice is this many days late or more (0: any dues). */
export const DUES_CHOICES = [0, 31, 61, 91] as const;
export const DUES_BUCKETS: Record<string, number> = {
  "0-30": 0,
  "31-60": 31,
  "61-90": 61,
  "90+": 91,
};

export type Locale = "en" | "ur";
export type Text = { en: string; ur: string };

export type Audience = {
  groups: Group[];
  /** Applies to parents and students. Teachers and other staff are always school-wide. */
  scope: "school" | "sections";
  /** Section ids, when scope is "sections". */
  sections: string[];
  /** Only parents whose dues are overdue by at least this many days. */
  duesDays: number | null;
};

export type Notice = {
  id: string;
  /** Sequential and without gaps: 1, 2, 3. Given when a notice is first published or scheduled, so a deleted draft leaves no gap. */
  ref: number | null;
  title: Text;
  body: Text;
  category: Category;
  priority: Priority;
  pinned: boolean;
  audience: Audience;
  /** Null for a draft. A time in the future is scheduled. ISO with offset. */
  publishAt: string | null;
  /** Last day the notice shows, inclusive. */
  expiresOn: string | null;
  unpublishedAt: string | null;
  createdAt: string;
  createdBy: string;
  publishedBy: string | null;
  editedAt: string | null;
};

export type HistoryAction =
  | "created"
  | "edited"
  | "scheduled"
  | "published"
  | "unpublished"
  | "duplicated";
export type HistoryEvent = {
  id: string;
  noticeId: string;
  at: string;
  by: string;
  action: HistoryAction;
};

export type Template = {
  id: "holiday" | "datesheet" | "fees" | "ptm" | "staffMeeting";
  category: Category;
  priority: Priority;
  groups: Group[];
  title: Text;
  body: Text;
};

export type Reach = {
  parents: number;
  students: number;
  teachers: number;
  staff: number;
  total: number;
};

export type ReadStats = {
  reach: number;
  read: number;
  /** 0 to 1. Null when nobody is a recipient. */
  rate: number | null;
  byGroup: { group: Group; reach: number; read: number }[];
  /** Parents and students by section. */
  bySection: {
    sectionId: string;
    label: string;
    reach: number;
    read: number;
  }[];
};

export type Row = {
  id: string;
  ref: number | null;
  title: Text;
  category: Category;
  priority: Priority;
  pinned: boolean;
  status: Status;
  audience: Audience;
  /** When it was or will be published. */
  publishAt: string | null;
  reach: number;
  readRate: number | null;
  createdBy: string;
  edited: boolean;
};

export type Filters = {
  q: string;
  status: "" | Status;
  category: "" | Category;
  audience: "" | Group;
  priority: "" | Priority;
  from: string;
  to: string;
  by: string;
  sort: Sort;
  dir: "asc" | "desc";
  page: number;
  pageSize: number;
};
export const DEFAULT_FILTERS: Filters = {
  q: "",
  status: "",
  category: "",
  audience: "",
  priority: "",
  from: "",
  to: "",
  by: "",
  sort: "date",
  dir: "desc",
  page: 1,
  pageSize: 10,
};

export type Paged<T> = {
  rows: T[];
  total: number;
  page: number;
  pageSize: number;
};

export type Summary = {
  publishedThisMonth: number;
  scheduled: number;
  drafts: number;
  /** Average read rate over notices published in the last 30 days. Null when there are none. */
  readRate: number | null;
};

export type AttentionItem =
  | { kind: "underRead"; id: string; ref: number | null; rate: number }
  | { kind: "soon"; id: string; ref: number | null; publishAt: string }
  | { kind: "staleDraft"; id: string; ref: number | null; days: number };

export type SectionEngagement = {
  sectionId: string;
  label: string;
  /** Average read rate of parents in the last 30 days. Null with no notices. */
  rate: number | null;
  notices: number;
};

export type Detail = {
  id: string;
  ref: number | null;
  title: Text;
  body: Text;
  category: Category;
  priority: Priority;
  pinned: boolean;
  status: Status;
  audience: Audience;
  publishAt: string | null;
  expiresOn: string | null;
  createdAt: string;
  createdBy: string;
  publishedBy: string | null;
  edited: boolean;
  /** Reader only: whether this reader has opened it. */
  unread?: boolean;
};

export type BoardItem = {
  id: string;
  ref: number | null;
  title: Text;
  excerpt: Text;
  category: Category;
  priority: Priority;
  pinned: boolean;
  publishAt: string;
  status: Status;
  unread: boolean;
  /** Class labels this notice is for, when scoped and the reader's children are in them. */
  forClasses: string[];
};

export type BoardFilters = {
  q: string;
  category: "" | Category;
  unread: boolean;
  /** Expired and archived notices. */
  archived: boolean;
  page: number;
  pageSize: number;
};

export type NotYetRead = {
  key: string;
  name: string;
  phone: string | null;
  classes: string[];
  group: Group;
};

export type MutationResult =
  { ok: true; id: string } | { ok: false; error: string; detail?: string };

export type DraftInput = {
  title: Text;
  body: Text;
  category: Category;
  priority: Priority;
  pinned: boolean;
  audience: Audience;
  expiresOn: string | null;
  /** "draft", "now", or an ISO time. */
  when: "draft" | "now" | string;
};

/** The status of a notice at a moment, derived and never stored. */
export function statusAt(
  n: Pick<Notice, "publishAt" | "expiresOn" | "unpublishedAt">,
  at: string,
): Status {
  if (n.unpublishedAt) return "archived";
  if (n.publishAt === null) return "draft";
  if (Date.parse(n.publishAt) > Date.parse(at)) return "scheduled";
  if (n.expiresOn && n.expiresOn < at.slice(0, 10)) return "expired";
  return "published";
}

export const emptyAudience = (): Audience => ({
  groups: [],
  scope: "school",
  sections: [],
  duesDays: null,
});

/** Chooses what to show in a locale. The other language is shown, with a note, when this one is empty. */
export function pick(
  t: Text,
  locale: string,
): { text: string; locale: Locale; fallback: boolean } {
  const want: Locale = locale === "ur" ? "ur" : "en";
  const other: Locale = want === "en" ? "ur" : "en";
  if (t[want].trim()) return { text: t[want], locale: want, fallback: false };
  return { text: t[other], locale: other, fallback: true };
}

export const excerptOf = (s: string, max = 140) => {
  const flat = s.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
};

/** The label the dashboard uses: parents only, staff only, or both. */
export function dashboardAudience(
  a: Audience,
): "parents" | "staff" | "everyone" {
  const staff = a.groups.includes("teachers") || a.groups.includes("staff");
  const parents = a.groups.includes("parents");
  if (parents && staff) return "everyone";
  return staff ? "staff" : "parents";
}

export const refLabel = (ref: number | null) =>
  ref === null ? "—" : `N-${String(ref).padStart(3, "0")}`;
