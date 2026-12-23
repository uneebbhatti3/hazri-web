// The notice board client. The API replaces this file; see docs/mock-contract-notices.md.
// Reads and writes wait about 300 ms in development. Permissions are checked by the caller (server actions).
import { peekSections } from "./classes.ts";
import {
  BODY_MAX,
  TITLE_MAX,
  LOW_READ_RATE,
  SCHEDULE_WARN_HOURS,
  STALE_DRAFT_DAYS,
  UNDER_READ_HOURS,
  dashboardAudience,
  excerptOf,
  type AttentionItem,
  type Audience,
  type BoardFilters,
  type BoardItem,
  type Detail,
  type DraftInput,
  type Filters,
  type HistoryEvent,
  type MutationResult,
  type Notice,
  type NotYetRead,
  type Paged,
  type Reach,
  type ReadStats,
  type Row,
  type SectionEngagement,
  type Status,
  type Summary,
} from "./notices-shared.ts";
import {
  TEMPLATES,
  addHistory,
  byId,
  isRead,
  isRecipient,
  ms,
  nameOfActor,
  nowAt,
  principalName,
  reachOf,
  readerFor,
  readerOf,
  recipientsOf,
  sectionLabel,
  state,
  statsOf,
  statusOf,
} from "./notices-store.ts";
import { school } from "./school.ts";

export * from "./notices-shared.ts";
export { TEMPLATES, principalName, reachOf };

const DAY = 86_400_000;
const HOUR = 3_600_000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const dev = process.env.NODE_ENV === "development";
/** Development only: wait, and MOCK_SCENARIO=error|empty|loading. */
async function read<T>(empty: T, real: () => T): Promise<T> {
  const scenario = dev ? process.env.MOCK_SCENARIO : undefined;
  if (dev) await sleep(scenario === "loading" ? 30_000 : 300);
  if (scenario === "error") throw new Error("Simulated error");
  return scenario === "empty" ? empty : real();
}
const delay = () => sleep(dev ? 300 : 0);
const fail = (error: string, detail?: string): MutationResult => ({
  ok: false,
  error,
  detail,
});
const ok = (id: string): MutationResult => ({ ok: true, id });

const live = (s: Status) =>
  s === "published" || s === "expired" || s === "archived";

function rowOf(n: Notice): Row {
  const status = statusOf(n);
  const stats = statsOf(n);
  return {
    id: n.id,
    ref: n.ref,
    title: n.title,
    category: n.category,
    priority: n.priority,
    pinned: n.pinned,
    status,
    audience: n.audience,
    publishAt: n.publishAt,
    reach: stats.reach,
    readRate: live(status) ? stats.rate : null,
    createdBy: nameOfActor(n.createdBy),
    edited: n.editedAt !== null,
  };
}

/** The date a notice sits at in lists: when it goes out, or when the draft was written. */
const dateOf = (n: Notice) => (n.publishAt ?? n.createdAt).slice(0, 10);

function filtered(f: Filters): Row[] {
  const q = f.q.trim().toLowerCase();
  const rows = state()
    .notices.filter((n) => {
      if (f.category && n.category !== f.category) return false;
      if (f.priority && n.priority !== f.priority) return false;
      if (f.audience && !n.audience.groups.includes(f.audience)) return false;
      if (f.by && n.createdBy !== f.by) return false;
      if (f.from && dateOf(n) < f.from) return false;
      if (f.to && dateOf(n) > f.to) return false;
      if (f.status && statusOf(n) !== f.status) return false;
      if (q) {
        const hay =
          `${n.title.en} ${n.title.ur} ${n.body.en} ${n.body.ur} N-${String(n.ref ?? "").padStart(3, "0")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .map(rowOf);
  const dir = f.dir === "asc" ? 1 : -1;
  const key = (r: Row): number | string =>
    f.sort === "ref"
      ? (r.ref ?? Infinity)
      : f.sort === "title"
        ? r.title.en.toLowerCase()
        : f.sort === "reach"
          ? r.reach
          : f.sort === "read"
            ? (r.readRate ?? -1)
            : (r.publishAt ?? "");
  return rows.sort((a, b) => {
    const x = key(a);
    const y = key(b);
    const c = x < y ? -1 : x > y ? 1 : 0;
    return c * dir || a.id.localeCompare(b.id, "en", { numeric: true });
  });
}

const paged = <T>(all: T[], page: number, size: number): Paged<T> => {
  const pages = Math.max(1, Math.ceil(all.length / size));
  const p = Math.min(Math.max(1, page), pages);
  return {
    rows: all.slice((p - 1) * size, p * size),
    total: all.length,
    page: p,
    pageSize: size,
  };
};

// ---------------------------------------------------------------------------
// Manager reads
// ---------------------------------------------------------------------------

export const getSummary = () =>
  read<Summary>(
    { publishedThisMonth: 0, scheduled: 0, drafts: 0, readRate: null },
    () => {
      const at = nowAt();
      const month = at.slice(0, 7);
      let publishedThisMonth = 0;
      let scheduled = 0;
      let drafts = 0;
      const rates: number[] = [];
      for (const n of state().notices) {
        const s = statusOf(n);
        if (s === "draft") drafts++;
        else if (s === "scheduled") scheduled++;
        else if (live(s) && n.publishAt) {
          if (n.publishAt.slice(0, 7) === month) publishedThisMonth++;
          const rate = statsOf(n).rate;
          if (ms(at) - ms(n.publishAt) <= 30 * DAY && rate !== null)
            rates.push(rate);
        }
      }
      return {
        publishedThisMonth,
        scheduled,
        drafts,
        readRate: rates.length
          ? rates.reduce((a, b) => a + b, 0) / rates.length
          : null,
      };
    },
  );

export const getAttention = () =>
  read<AttentionItem[]>([], () => {
    const at = ms(nowAt());
    const out: AttentionItem[] = [];
    for (const n of state().notices) {
      const s = statusOf(n);
      if (s === "published" && n.priority === "important" && n.publishAt) {
        const rate = statsOf(n).rate;
        if (
          at - ms(n.publishAt) >= UNDER_READ_HOURS * HOUR &&
          rate !== null &&
          rate < LOW_READ_RATE
        )
          out.push({ kind: "underRead", id: n.id, ref: n.ref, rate });
      } else if (
        s === "scheduled" &&
        n.publishAt &&
        ms(n.publishAt) - at <= SCHEDULE_WARN_HOURS * HOUR
      ) {
        out.push({
          kind: "soon",
          id: n.id,
          ref: n.ref,
          publishAt: n.publishAt,
        });
      } else if (s === "draft") {
        const days = Math.floor((at - ms(n.createdAt)) / DAY);
        if (days >= STALE_DRAFT_DAYS)
          out.push({ kind: "staleDraft", id: n.id, ref: n.ref, days });
      }
    }
    return out;
  });

/** Parents' average read rate per section over the last 30 days. */
export const getEngagement = () =>
  read<SectionEngagement[]>([], () => {
    const at = ms(nowAt());
    const recent = state().notices.filter((n) => {
      const s = statusOf(n);
      return (
        (s === "published" || s === "expired") &&
        n.audience.groups.includes("parents") &&
        n.publishAt !== null &&
        at - ms(n.publishAt) <= 30 * DAY
      );
    });
    return peekSections().map((sec) => {
      const rates: number[] = [];
      for (const n of recent) {
        const x = statsOf(n).bySection.find((b) => b.sectionId === sec.id);
        if (x && x.reach > 0) rates.push(x.read / x.reach);
      }
      return {
        sectionId: sec.id,
        label: sec.label.replace(/^Class /, ""),
        rate: rates.length
          ? rates.reduce((a, b) => a + b, 0) / rates.length
          : null,
        notices: rates.length,
      };
    });
  });

export const listNotices = (f: Filters) =>
  read<Paged<Row>>({ rows: [], total: 0, page: 1, pageSize: f.pageSize }, () =>
    paged(filtered(f), f.page, f.pageSize),
  );

export const exportNotices = (f: Filters) => read<Row[]>([], () => filtered(f));

export const getCreators = () =>
  read<{ id: string; name: string }[]>([], () =>
    [...new Set(state().notices.map((n) => n.createdBy))].map((id) => ({
      id,
      name: nameOfActor(id),
    })),
  );

const detailOf = (n: Notice, unread?: boolean): Detail => ({
  id: n.id,
  ref: n.ref,
  title: n.title,
  body: n.body,
  category: n.category,
  priority: n.priority,
  pinned: n.pinned,
  status: statusOf(n),
  audience: n.audience,
  publishAt: n.publishAt,
  expiresOn: n.expiresOn,
  createdAt: n.createdAt,
  createdBy: nameOfActor(n.createdBy),
  publishedBy: n.publishedBy ? nameOfActor(n.publishedBy) : null,
  edited: n.editedAt !== null,
  unread,
});

/** A manager reads any notice. A reader reads only a notice that has gone out and is for them. */
export const getDetail = (id: string, role: string, manager: boolean) =>
  read<Detail | null>(null, () => {
    const n = byId(id);
    if (!n) return null;
    if (manager) return detailOf(n);
    const s = statusOf(n);
    const reader = readerFor(role);
    if (!live(s) || !isRecipient(n.audience, reader)) return null;
    return detailOf(
      n,
      !isRead(n, {
        key: reader.key,
        group: reader.group,
        name: "",
        phone: null,
        sectionIds: reader.sectionIds,
      }),
    );
  });

export const getReadStatus = (id: string) =>
  read<ReadStats | null>(null, () => {
    const n = byId(id);
    return n && live(statusOf(n)) ? statsOf(n) : null;
  });

function notRead(id: string) {
  const n = byId(id);
  if (!n || !live(statusOf(n))) return [];
  const has = readerOf(n);
  return recipientsOf(n.audience)
    .filter((r) => !has(r))
    .sort((a, b) => a.name.localeCompare(b.name));
}

const toNotYet = (r: ReturnType<typeof notRead>[number]): NotYetRead => ({
  key: r.key,
  name: r.name,
  phone: r.phone,
  group: r.group,
  classes: r.sectionIds.map(sectionLabel),
});

export const listNotYetRead = (id: string, page: number, pageSize: number) =>
  read<Paged<NotYetRead>>({ rows: [], total: 0, page: 1, pageSize }, () =>
    paged(notRead(id).map(toNotYet), page, pageSize),
  );

/** Name, phone and class: nothing more. */
export const exportNotYetRead = (id: string) =>
  read<NotYetRead[]>([], () => notRead(id).map(toNotYet));

export const getHistory = (id: string) =>
  read<(HistoryEvent & { byName: string })[]>([], () => {
    const n = byId(id);
    if (!n) return [];
    const events = state().history.filter((h) => h.noticeId === id);
    // A scheduled notice goes out by itself: the event appears once its time has passed.
    if (
      n.publishAt &&
      ms(n.publishAt) <= ms(nowAt()) &&
      !events.some((e) => e.action === "published")
    )
      events.push({
        id: `h-auto-${id}`,
        noticeId: id,
        at: n.publishAt,
        by: n.publishedBy ?? n.createdBy,
        action: "published",
      });
    return events
      .sort((a, b) => ms(b.at) - ms(a.at))
      .map((e) => ({ ...e, byName: nameOfActor(e.by) }));
  });

export const estimateReach = (a: Audience) =>
  read<Reach>(
    { parents: 0, students: 0, teachers: 0, staff: 0, total: 0 },
    () => reachOf(a),
  );

export const getTemplates = () => read([], () => [...TEMPLATES]);

export const getSectionOptions = () =>
  read([], () =>
    peekSections().map((s) => ({
      id: s.id,
      label: s.label.replace(/^Class /, ""),
      wing: s.wing,
      grade: Number(s.classId.replace("class-", "")),
    })),
  );

// ---------------------------------------------------------------------------
// Reader board
// ---------------------------------------------------------------------------

function boardOf(role: string, f: BoardFilters) {
  const reader = readerFor(role);
  const me = {
    key: reader.key,
    group: reader.group,
    name: "",
    phone: null,
    sectionIds: reader.sectionIds,
  };
  const q = f.q.trim().toLowerCase();
  const items = state()
    .notices.filter((n) => {
      const s = statusOf(n);
      if (!live(s) || !isRecipient(n.audience, reader)) return false;
      if ((s === "published") === f.archived) return false;
      if (f.category && n.category !== f.category) return false;
      if (
        q &&
        !`${n.title.en} ${n.title.ur} ${n.body.en} ${n.body.ur}`
          .toLowerCase()
          .includes(q)
      )
        return false;
      return true;
    })
    .map((n): BoardItem => {
      const scopedChildren =
        (reader.group === "parents" || reader.group === "students") &&
        n.audience.scope === "sections"
          ? reader.sectionIds
              .filter((s) => n.audience.sections.includes(s))
              .map(sectionLabel)
          : [];
      return {
        id: n.id,
        ref: n.ref,
        title: n.title,
        excerpt: { en: excerptOf(n.body.en), ur: excerptOf(n.body.ur) },
        category: n.category,
        priority: n.priority,
        pinned: n.pinned && statusOf(n) === "published",
        publishAt: n.publishAt!,
        status: statusOf(n),
        unread: !isRead(n, me),
        forClasses: scopedChildren,
      };
    })
    .filter((i) => !f.unread || i.unread);
  return items.sort(
    (a, b) =>
      Number(b.pinned) - Number(a.pinned) || ms(b.publishAt) - ms(a.publishAt),
  );
}

export const getBoard = (role: string, f: BoardFilters) =>
  read<Paged<BoardItem> & { unread: number }>(
    { rows: [], total: 0, page: 1, pageSize: f.pageSize, unread: 0 },
    () => {
      const all = boardOf(role, f);
      const unread = boardOf(role, {
        ...f,
        unread: true,
        category: "",
        q: "",
        archived: false,
      }).length;
      return { ...paged(all, f.page, f.pageSize), unread };
    },
  );

/** What the dashboard's "Recent notices" shows: the newest published notices for a role, five by default. */
export const getRecent = (role: string, manager: boolean, count = 5) =>
  read<
    {
      id: string;
      title: { en: string; ur: string };
      audience: "parents" | "staff" | "everyone";
      sentOn: string;
    }[]
  >([], () => {
    const reader = readerFor(role);
    return state()
      .notices.filter(
        (n) =>
          statusOf(n) === "published" &&
          (manager || isRecipient(n.audience, reader)),
      )
      .sort((a, b) => ms(b.publishAt!) - ms(a.publishAt!))
      .slice(0, count)
      .map((n) => ({
        id: n.id,
        title: n.title,
        audience: dashboardAudience(n.audience),
        sentOn: n.publishAt!.slice(0, 10),
      }));
  });

export async function markRead(
  id: string,
  role: string,
): Promise<MutationResult> {
  await delay();
  const n = byId(id);
  const reader = readerFor(role);
  if (!n || !live(statusOf(n)) || !isRecipient(n.audience, reader))
    return fail("notFound");
  const s = state();
  const k = `${id}|${reader.key}`;
  if (!s.reads.has(k)) {
    s.reads.set(k, nowAt());
    s.readsRev++;
  }
  return ok(id);
}

export async function markAllRead(role: string): Promise<MutationResult> {
  await delay();
  const reader = readerFor(role);
  const s = state();
  for (const i of boardOf(role, {
    q: "",
    category: "",
    unread: true,
    archived: false,
    page: 1,
    pageSize: 1,
  })) {
    s.reads.set(`${i.id}|${reader.key}`, nowAt());
  }
  s.readsRev++;
  return ok("all");
}

// ---------------------------------------------------------------------------
// Changes
// ---------------------------------------------------------------------------

const nextId = () =>
  `n-${Math.max(0, ...state().notices.map((n) => Number(n.id.slice(2)))) + 1}`;
const actorOf = (role: string) => (role === "owner" ? "owner" : "principal");

function validate(input: DraftInput, editing?: Notice): MutationResult | null {
  const { title, body, audience: a } = input;
  const langs = (["en", "ur"] as const).filter(
    (l) => title[l].trim() && body[l].trim(),
  );
  if (langs.length === 0) return fail("noLanguage");
  for (const l of ["en", "ur"] as const) {
    if (title[l].length > TITLE_MAX || body[l].length > BODY_MAX)
      return fail("tooLong");
    if (!!title[l].trim() !== !!body[l].trim()) return fail("incomplete");
  }
  if (a.groups.length === 0) return fail("noAudience");
  const known = new Set(peekSections().map((s) => s.id));
  if (
    a.scope === "sections" &&
    (a.sections.length === 0 || a.sections.some((s) => !known.has(s)))
  )
    return fail("noSections");
  if (a.duesDays !== null && !a.groups.includes("parents"))
    return fail("duesNeedsParents");
  if (input.when !== "draft" && !editing?.publishAt) {
    if (reachOf(a).total === 0) return fail("noReach");
  }
  if (input.when !== "draft" && input.when !== "now") {
    if (Number.isNaN(ms(input.when)) || ms(input.when) <= ms(nowAt()))
      return fail("pastSchedule");
  }
  const start =
    input.when === "draft" || input.when === "now"
      ? nowAt().slice(0, 10)
      : input.when.slice(0, 10);
  if (input.expiresOn && input.expiresOn <= start) return fail("badExpiry");
  if (input.pinned && !input.expiresOn) return fail("pinNeedsExpiry");
  return null;
}

export async function createNotice(
  input: DraftInput,
  role: string,
): Promise<MutationResult> {
  await delay();
  const bad = validate(input);
  if (bad) return bad;
  const s = state();
  const at = nowAt();
  const going = input.when !== "draft";
  const n: Notice = {
    id: nextId(),
    ref: going ? s.nextRef++ : null,
    title: input.title,
    body: input.body,
    category: input.category,
    priority: input.priority,
    pinned: input.pinned,
    audience: input.audience,
    publishAt: !going ? null : input.when === "now" ? at : input.when,
    expiresOn: input.expiresOn,
    unpublishedAt: null,
    createdAt: at,
    createdBy: actorOf(role),
    publishedBy: going ? actorOf(role) : null,
    editedAt: null,
  };
  s.notices.push(n);
  addHistory(n.id, "created", n.createdBy);
  if (going)
    addHistory(
      n.id,
      input.when === "now" ? "published" : "scheduled",
      n.createdBy,
    );
  s.readsRev++;
  return ok(n.id);
}

export async function updateNotice(
  id: string,
  input: DraftInput,
  role: string,
): Promise<MutationResult> {
  await delay();
  const n = byId(id);
  if (!n) return fail("notFound");
  const status = statusOf(n);
  const s = state();
  if (status === "expired" || status === "archived") return fail("locked");
  if (status === "published") {
    // The text can be corrected. The audience and the schedule are locked: duplicate to change them.
    const bad = validate(
      {
        ...input,
        audience: n.audience,
        expiresOn: n.expiresOn,
        when: n.publishAt!,
      },
      n,
    );
    if (bad && bad.ok === false && bad.error !== "pastSchedule") return bad;
    n.title = input.title;
    n.body = input.body;
    n.category = input.category;
    n.priority = input.priority;
    n.pinned = input.pinned && n.expiresOn !== null;
    n.editedAt = nowAt();
    addHistory(id, "edited", actorOf(role));
    return ok(id);
  }
  if (status === "scheduled" && input.when === "draft")
    return fail("cannotUnschedule");
  const bad = validate(input, status === "draft" ? undefined : n);
  if (bad) return bad;
  const going = input.when !== "draft";
  n.title = input.title;
  n.body = input.body;
  n.category = input.category;
  n.priority = input.priority;
  n.pinned = input.pinned;
  n.audience = input.audience;
  n.expiresOn = input.expiresOn;
  if (going) {
    n.ref ??= s.nextRef++;
    n.publishAt = input.when === "now" ? nowAt() : input.when;
    n.publishedBy = actorOf(role);
    addHistory(
      id,
      input.when === "now" ? "published" : "scheduled",
      actorOf(role),
    );
  } else {
    n.editedAt = nowAt();
    addHistory(id, "edited", actorOf(role));
  }
  s.readsRev++;
  return ok(id);
}

export async function publishNow(
  id: string,
  role: string,
): Promise<MutationResult> {
  await delay();
  const n = byId(id);
  if (!n) return fail("notFound");
  const status = statusOf(n);
  if (status !== "draft" && status !== "scheduled") return fail("locked");
  if (reachOf(n.audience).total === 0) return fail("noReach");
  if (n.expiresOn && n.expiresOn <= nowAt().slice(0, 10))
    return fail("badExpiry");
  const s = state();
  n.ref ??= s.nextRef++;
  n.publishAt = nowAt();
  n.publishedBy = actorOf(role);
  addHistory(id, "published", actorOf(role));
  s.readsRev++;
  return ok(id);
}

export async function unpublish(
  id: string,
  role: string,
): Promise<MutationResult> {
  await delay();
  const n = byId(id);
  if (!n) return fail("notFound");
  const status = statusOf(n);
  if (status !== "published" && status !== "expired")
    return fail("notPublished");
  n.unpublishedAt = nowAt();
  addHistory(id, "unpublished", actorOf(role));
  state().readsRev++;
  return ok(id);
}

export async function duplicateNotice(
  id: string,
  role: string,
): Promise<MutationResult> {
  await delay();
  const n = byId(id);
  if (!n) return fail("notFound");
  const s = state();
  const copy: Notice = {
    ...n,
    audience: {
      ...n.audience,
      groups: [...n.audience.groups],
      sections: [...n.audience.sections],
    },
    id: nextId(),
    ref: null,
    publishAt: null,
    expiresOn: null,
    unpublishedAt: null,
    createdAt: nowAt(),
    createdBy: actorOf(role),
    publishedBy: null,
    editedAt: null,
    pinned: false,
  };
  s.notices.push(copy);
  addHistory(copy.id, "duplicated", actorOf(role));
  return ok(copy.id);
}

/** Only a draft can be deleted: anything that went out stays on record. */
export async function deleteNotice(id: string): Promise<MutationResult> {
  await delay();
  const n = byId(id);
  if (!n) return fail("notFound");
  if (statusOf(n) !== "draft" || n.ref !== null) return fail("notDraft");
  const s = state();
  s.notices = s.notices.filter((x) => x.id !== id);
  s.history = s.history.filter((h) => h.noticeId !== id);
  return ok(id);
}

export const letterhead = () => ({
  name: school.name,
  city: school.city,
  principal: principalName(),
  /** The mock clock, so the form checks a schedule against the same time the server does. */
  now: nowAt(),
});
