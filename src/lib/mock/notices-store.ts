// The notice board's in-memory store: notices, history, reads, and everything derived from the school.
// Status, reach and reads are derived, never stored. The API replaces this file.
import { now } from "./clock.ts";
import { tenantOf } from "./tenant.ts";
import { peekSections } from "./classes.ts";
import { rand } from "./random.ts";
import { OWNER_NAME } from "./roles-store.ts";
import { dues, getSchool, TODAY } from "./school.ts";
import { isActive } from "./staff-status.ts";
import { peek } from "./students.ts";
import {
  LOW_READ_RATE,
  statusAt,
  type Audience,
  type Category,
  type Group,
  type HistoryEvent,
  type Notice,
  type Priority,
  type Reach,
  type ReadStats,
  type Status,
  type Template,
  type Text,
} from "./notices-shared.ts";

const DAY = 86_400_000;
const HOUR = 3_600_000;

/** An ISO time with the school's offset. */
export const atOf = (date: string, time = "09:00") =>
  `${date}T${time}:00+05:00`;
export const nowAt = () => {
  const c = now();
  return atOf(c.date, c.time);
};
export const ms = (iso: string) => Date.parse(iso);

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------

export type Recipient = {
  key: string;
  group: Group;
  name: string;
  phone: string | null;
  /** Section ids of the children, or of the student. Empty for staff. */
  sectionIds: string[];
};

const sections = () => peekSections();
export const sectionLabel = (id: string) =>
  sections()
    .find((s) => s.id === id)
    ?.label.replace(/^Class /, "") ?? id;

type Facts = {
  version: number;
  overdue: Map<string, number>;
  guardianOf: Map<string, string>;
  guardians: Map<string, { name: string; phone: string }>;
};
let factsCache: Facts | null = null;
function facts(): Facts {
  const { school, store } = peek();
  if (factsCache && factsCache.version === school.version) return factsCache;
  const overdue = new Map(dues(school).map((d) => [d.id, d.overdueDays]));
  const guardianOf = new Map<string, string>();
  const guardians = new Map<string, { name: string; phone: string }>();
  for (const st of school.students) {
    const gid = store.profiles.get(st.id)?.guardianIds[0];
    const g = gid ? store.guardians.get(gid) : undefined;
    if (!gid || !g) continue;
    guardianOf.set(st.id, gid);
    guardians.set(gid, { name: g.name, phone: g.phone });
  }
  recipientCache.clear();
  return (factsCache = {
    version: school.version,
    overdue,
    guardianOf,
    guardians,
  });
}

const inScope = (a: Audience, sectionId: string) =>
  a.scope === "school" || a.sections.includes(sectionId);
const qualifies = (a: Audience, studentId: string) =>
  a.duesDays === null || (facts().overdue.get(studentId) ?? -1) >= a.duesDays;

const recipientCache = new Map<string, Recipient[]>();

/** Everyone a notice with this audience is for. Parents count once per family. */
export function recipientsOf(a: Audience): Recipient[] {
  const f = facts();
  const key = JSON.stringify([a.groups, a.scope, a.sections, a.duesDays]);
  const hit = recipientCache.get(key);
  if (hit) return hit;
  const school = getSchool();
  const out: Recipient[] = [];
  if (a.groups.includes("parents")) {
    const fam = new Map<string, Recipient>();
    for (const st of school.students) {
      if (!inScope(a, st.classId) || !qualifies(a, st.id)) continue;
      const gid = f.guardianOf.get(st.id);
      if (!gid) continue;
      const r = fam.get(gid);
      if (r) {
        if (!r.sectionIds.includes(st.classId)) r.sectionIds.push(st.classId);
      } else {
        const g = f.guardians.get(gid)!;
        fam.set(gid, {
          key: `g:${gid}`,
          group: "parents",
          name: g.name,
          phone: g.phone,
          sectionIds: [st.classId],
        });
      }
    }
    out.push(...fam.values());
  }
  if (a.groups.includes("students")) {
    for (const st of school.students) {
      if (!inScope(a, st.classId)) continue;
      out.push({
        key: `s:${st.id}`,
        group: "students",
        name: st.name,
        phone: null,
        sectionIds: [st.classId],
      });
    }
  }
  for (const m of school.staff) {
    if (!isActive(m.id)) continue;
    const group: Group = m.role === "teacher" ? "teachers" : "staff";
    if (!a.groups.includes(group)) continue;
    out.push({
      key: `m:${m.id}`,
      group,
      name: m.name,
      phone: null,
      sectionIds: [],
    });
  }
  recipientCache.set(key, out);
  return out;
}

export function reachOf(a: Audience): Reach {
  const r = recipientsOf(a);
  const n = (g: Group) => r.filter((x) => x.group === g).length;
  return {
    parents: n("parents"),
    students: n("students"),
    teachers: n("teachers"),
    staff: n("staff"),
    total: r.length,
  };
}

// ---------------------------------------------------------------------------
// Who is reading (the mock session)
// ---------------------------------------------------------------------------

export type Reader = {
  role: string;
  group: Group;
  key: string;
  sectionIds: string[];
  studentIds: string[];
};

/** The signed-in reader for a role. A parent has children in several classes, to check the class chips. */
export function readerFor(role: string): Reader {
  const school = getSchool();
  const f = facts();
  // A school with no students has no parent or student to read as.
  if ((role === "parent" || role === "student") && school.students.length === 0)
    return {
      role,
      group: role === "parent" ? "parents" : "students",
      key: `none:${role}`,
      sectionIds: [],
      studentIds: [],
    };
  if (role === "parent") {
    const byGuardian = new Map<string, string[]>();
    for (const st of school.students) {
      const g = f.guardianOf.get(st.id);
      if (g) byGuardian.set(g, [...(byGuardian.get(g) ?? []), st.id]);
    }
    const pick =
      [...byGuardian].find(
        ([, ids]) =>
          new Set(
            ids.map((i) => school.students.find((s) => s.id === i)!.classId),
          ).size > 1,
      ) ?? [...byGuardian][0]!;
    const kids = pick[1].map((i) => school.students.find((s) => s.id === i)!);
    return {
      role,
      group: "parents",
      key: `g:${pick[0]}`,
      sectionIds: [...new Set(kids.map((k) => k.classId))],
      studentIds: kids.map((k) => k.id),
    };
  }
  if (role === "student") {
    const st = school.students.find((s) => s.classId === "c-8-A")!;
    return {
      role,
      group: "students",
      key: `s:${st.id}`,
      sectionIds: [st.classId],
      studentIds: [st.id],
    };
  }
  const staff =
    role === "teacher" ? "t-01" : role === "accountant" ? "a-01" : "o-01";
  return {
    role,
    group: role === "teacher" ? "teachers" : "staff",
    key: `m:${staff}`,
    sectionIds: [],
    studentIds: [],
  };
}

/** Whether a notice with this audience is for this reader. Same rule as recipientsOf. */
export function isRecipient(a: Audience, r: Reader): boolean {
  if (!a.groups.includes(r.group)) return false;
  if (r.group === "teachers" || r.group === "staff") return true;
  if (
    a.scope === "sections" &&
    !r.sectionIds.some((s) => a.sections.includes(s))
  )
    return false;
  if (r.group === "parents") {
    const school = getSchool();
    return r.studentIds.some(
      (id) =>
        inScope(a, school.students.find((s) => s.id === id)!.classId) &&
        qualifies(a, id),
    );
  }
  return true;
}

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

/** Sections whose parents are slow to read, so the engagement chart has low bars. */
const SLOW_SECTIONS = new Set(["c-2-A", "c-4-B", "c-7-A", "c-9-B"]);

const hashKey = (s: string) =>
  [...s].reduce(
    (h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0,
    2166136261,
  );

const keyHashes = new Map<string, number>();
const hashed = (k: string) => {
  let h = keyHashes.get(k);
  if (h === undefined) keyHashes.set(k, (h = hashKey(k)));
  return h;
};

const MOCK_READERS = new Set<string>();

/**
 * A fast "has this recipient read it" for one notice. Everything that depends only on the
 * notice and the clock is worked out once, so a notice with thousands of recipients stays cheap.
 */
export function readerOf(n: Notice): (r: Recipient) => boolean {
  const at = ms(nowAt());
  const prefix = `${n.id}|`;
  const mine = new Set<string>();
  for (const k of state().reads.keys())
    if (k.startsWith(prefix)) mine.add(k.slice(prefix.length));
  if (n.publishAt === null || ms(n.publishAt) > at)
    return (r) => mine.has(r.key);
  const pub = ms(n.publishAt);
  const base = 0.35 + 0.6 * (1 - Math.exp(-Math.max(0, (at - pub) / DAY) / 6));
  // The signed-in readers have the last week's notices unread, so there is something to open.
  const fresh = at - pub < 7 * DAY;
  const nh = hashKey(n.id);
  return (r) => {
    if (mine.has(r.key)) return true;
    if (fresh && MOCK_READERS.has(r.key)) return false;
    let p = base;
    if (r.group === "teachers" || r.group === "staff") p += 0.1;
    if (r.group === "students") p -= 0.05;
    if (r.sectionIds.some((x) => SLOW_SECTIONS.has(x))) p *= 0.7;
    return rand(hashed(r.key), nh) < Math.min(0.98, p);
  };
}

export const isRead = (n: Notice, r: Recipient) => readerOf(n)(r);

export const readAtOf = (n: Notice, r: Recipient) => {
  const real = state().reads.get(`${n.id}|${r.key}`);
  if (real) return real;
  const hours = 1 + rand(hashKey(r.key), hashKey(n.id), 9) * 70;
  return new Date(
    Math.min(ms(nowAt()), ms(n.publishAt!) + hours * HOUR),
  ).toISOString();
};

const statsCache = new Map<string, { v: string; stats: ReadStats }>();
export function statsOf(n: Notice): ReadStats {
  const s = state();
  // Reach and reads depend on the school, the real reads and the time of day.
  const v = `${facts().version}|${s.readsRev}|${nowAt().slice(0, 13)}`;
  const hit = statsCache.get(n.id);
  if (hit && hit.v === v) return hit.stats;
  const rec = recipientsOf(n.audience);
  const has = readerOf(n);
  const groups = new Map<Group, { reach: number; read: number }>();
  const secs = new Map<string, { reach: number; read: number }>();
  let read = 0;
  for (const r of rec) {
    const got = has(r);
    if (got) read++;
    const g = groups.get(r.group) ?? { reach: 0, read: 0 };
    g.reach++;
    if (got) g.read++;
    groups.set(r.group, g);
    if (r.group === "parents") {
      for (const id of r.sectionIds) {
        const x = secs.get(id) ?? { reach: 0, read: 0 };
        x.reach++;
        if (got) x.read++;
        secs.set(id, x);
      }
    }
  }
  const stats: ReadStats = {
    reach: rec.length,
    read,
    rate: rec.length ? read / rec.length : null,
    byGroup: [...groups].map(([group, x]) => ({ group, ...x })),
    bySection: [...secs]
      .map(([sectionId, x]) => ({
        sectionId,
        label: sectionLabel(sectionId),
        ...x,
      }))
      .sort((a, b) =>
        a.sectionId.localeCompare(b.sectionId, "en", { numeric: true }),
      ),
  };
  statsCache.set(n.id, { v, stats });
  return stats;
}

// ---------------------------------------------------------------------------
// The store
// ---------------------------------------------------------------------------

type State = {
  version: 1;
  notices: Notice[];
  history: HistoryEvent[];
  reads: Map<string, string>;
  readsRev: number;
  seq: number;
  nextRef: number;
};
const g = globalThis as unknown as { __hazriNotices?: State };

export function state(): State {
  if (g.__hazriNotices?.version === 1) return g.__hazriNotices;
  const notices = seed();
  const s: State = {
    version: 1,
    notices,
    history: [],
    reads: new Map(),
    readsRev: 0,
    seq: 0,
    nextRef: Math.max(0, ...notices.map((n) => n.ref ?? 0)) + 1,
  };
  g.__hazriNotices = s;
  s.history = seedHistory(notices, s);
  for (const role of ["parent", "student", "teacher", "accountant"])
    MOCK_READERS.add(readerFor(role).key);
  return s;
}

export const statusOf = (n: Notice): Status => statusAt(n, nowAt());
export const byId = (id: string) => state().notices.find((n) => n.id === id);

/** The name shown for a creator id. */
export function nameOfActor(id: string): string {
  if (id === "owner") return OWNER_NAME;
  const m = getSchool().staff.find(
    (x) => x.id === (id === "principal" ? "o-01" : id),
  );
  return m?.name ?? "Staff";
}

export function principalName() {
  return nameOfActor("principal");
}

export const nextHistoryId = () => `h-${++state().seq}`;

export function addHistory(
  noticeId: string,
  action: HistoryEvent["action"],
  by: string,
  at = nowAt(),
) {
  state().history.push({ id: nextHistoryId(), noticeId, at, by, action });
}

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

const grades = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i).flatMap((g) => [
    `c-${g}-A`,
    `c-${g}-B`,
  ]);
const ALL: Group[] = ["parents", "students", "teachers", "staff"];
const school = (groups: Group[]): Audience => ({
  groups,
  scope: "school",
  sections: [],
  duesDays: null,
});
const scoped = (groups: Group[], from: number, to: number): Audience => ({
  groups,
  scope: "sections",
  sections: grades(from, to),
  duesDays: null,
});

type Seed = {
  title: Text;
  body: Text;
  category: Category;
  priority?: Priority;
  pinned?: boolean;
  audience: Audience;
  /** Date and time, or null for a draft. */
  at: [string, string] | null;
  expiresOn?: string;
  by?: "owner" | "principal";
  /** When it was written, if not when it was published. */
  created?: [string, string];
};

const SEEDS: Seed[] = [
  {
    title: {
      en: "School reopens on 17 August",
      ur: "اسکول 17 اگست کو کھلے گا",
    },
    body: {
      en: "School reopens on Monday 17 August after the summer vacation. Classes run from 8:00 am to 1:30 pm. Please make sure students come in the new uniform.",
      ur: "گرمیوں کی چھٹیوں کے بعد اسکول پیر 17 اگست کو کھلے گا۔ کلاسیں صبح 8:00 سے دوپہر 1:30 تک ہوں گی۔ براہ کرم بچوں کو نئی یونیفارم میں بھیجیں۔",
    },
    category: "general",
    audience: school(ALL),
    at: ["2026-08-10", "09:00"],
  },
  {
    title: {
      en: "September fee challans issued",
      ur: "ستمبر کے فیس چالان جاری",
    },
    body: {
      en: "Fee challans for September have been issued. Please pay by the 10th of the month at the school office or through the bank.",
      ur: "ستمبر کے فیس چالان جاری کر دیے گئے ہیں۔ براہ کرم مہینے کی 10 تاریخ تک اسکول آفس یا بینک میں ادا کریں۔",
    },
    category: "fees",
    audience: school(["parents"]),
    at: ["2026-09-01", "10:00"],
  },
  {
    title: {
      en: "Curriculum planning meeting",
      ur: "نصاب کی منصوبہ بندی کا اجلاس",
    },
    body: {
      en: "All teachers are requested to attend the curriculum planning meeting on Thursday after school in the staff room.",
      ur: "تمام اساتذہ سے گزارش ہے کہ جمعرات کو چھٹی کے بعد اسٹاف روم میں نصاب کی منصوبہ بندی کے اجلاس میں شریک ہوں۔",
    },
    category: "meeting",
    audience: school(["teachers"]),
    at: ["2026-09-15", "11:00"],
    by: "principal",
  },
  {
    title: {
      en: "First term exams begin on 12 October",
      ur: "پہلے سمسٹر کے امتحانات 12 اکتوبر سے شروع",
    },
    body: {
      en: "The first term exams begin on Monday 12 October. The date sheet is attached to the diary. Students must bring their own stationery.",
      ur: "پہلے سمسٹر کے امتحانات پیر 12 اکتوبر سے شروع ہوں گے۔ ڈیٹ شیٹ ڈائری میں لگا دی گئی ہے۔ طلبہ اپنا سٹیشنری کا سامان ساتھ لائیں۔",
    },
    category: "exam",
    priority: "important",
    audience: school(["parents", "students", "teachers"]),
    at: ["2026-09-28", "09:30"],
  },
  {
    title: {
      en: "October fee challans issued",
      ur: "اکتوبر کے فیس چالان جاری",
    },
    body: {
      en: "Fee challans for October have been issued. Please pay by the 10th.",
      ur: "اکتوبر کے فیس چالان جاری کر دیے گئے ہیں۔ براہ کرم 10 تاریخ تک ادا کریں۔",
    },
    category: "fees",
    audience: school(["parents"]),
    at: ["2026-10-01", "10:00"],
  },
  {
    title: {
      en: "School closed on Monday 2 November",
      ur: "پیر 2 نومبر کو اسکول بند رہے گا",
    },
    body: {
      en: "The school will remain closed on Monday 2 November. Classes resume on Tuesday.",
      ur: "پیر 2 نومبر کو اسکول بند رہے گا۔ کلاسیں منگل کو دوبارہ شروع ہوں گی۔",
    },
    category: "holiday",
    audience: school(ALL),
    at: ["2026-10-27", "12:00"],
    expiresOn: "2026-11-03",
  },
  {
    title: {
      en: "November fee challans issued",
      ur: "نومبر کے فیس چالان جاری",
    },
    body: {
      en: "Fee challans for November have been issued. Please pay by the 10th.",
      ur: "نومبر کے فیس چالان جاری کر دیے گئے ہیں۔ براہ کرم 10 تاریخ تک ادا کریں۔",
    },
    category: "fees",
    audience: school(["parents"]),
    at: ["2026-11-02", "10:00"],
  },
  {
    title: {
      en: "Annual sports day on 27 November",
      ur: "سالانہ کھیلوں کا دن 27 نومبر کو",
    },
    body: {
      en: "The annual sports day will be held on Friday 27 November at the school ground. Parents are welcome from 10:00 am.",
      ur: "سالانہ کھیلوں کا دن جمعہ 27 نومبر کو اسکول گراؤنڈ میں منعقد ہوگا۔ والدین صبح 10:00 بجے سے تشریف لا سکتے ہیں۔",
    },
    category: "event",
    audience: school(["parents", "students", "teachers"]),
    at: ["2026-11-16", "10:00"],
  },
  {
    title: {
      en: "Parent-teacher meeting for classes 1 to 5",
      ur: "کلاس 1 سے 5 کے والدین اور اساتذہ کی ملاقات",
    },
    body: {
      en: "A parent-teacher meeting for classes 1 to 5 will be held on Saturday 5 December from 9:00 am to 12:00 pm. Please meet your child's class teacher and collect the progress report.",
      ur: "کلاس 1 سے 5 کے والدین اور اساتذہ کی ملاقات ہفتہ 5 دسمبر کو صبح 9:00 سے دوپہر 12:00 تک ہوگی۔ براہ کرم اپنے بچے کی کلاس ٹیچر سے ملیں اور پراگریس رپورٹ لے جائیں۔",
    },
    category: "meeting",
    audience: scoped(["parents"], 1, 5),
    at: ["2026-11-28", "09:00"],
    by: "principal",
  },
  {
    title: {
      en: "December fee challans issued",
      ur: "دسمبر کے فیس چالان جاری",
    },
    body: {
      en: "Fee challans for December have been issued. Please pay by the 10th of the month at the school office or through the bank. Contact the office if you have not received the challan.",
      ur: "دسمبر کے فیس چالان جاری کر دیے گئے ہیں۔ براہ کرم مہینے کی 10 تاریخ تک اسکول آفس یا بینک میں ادا کریں۔ چالان نہ ملنے پر دفتر سے رابطہ کریں۔",
    },
    category: "fees",
    audience: school(["parents"]),
    at: ["2026-12-01", "10:00"],
  },
  {
    title: {
      en: "Staff meeting on Friday after school",
      ur: "جمعہ کو چھٹی کے بعد اسٹاف میٹنگ",
    },
    body: {
      en: "All staff are requested to attend a meeting on Friday after school in the staff room. We will plan the winter vacation duties and the second term.",
      ur: "تمام عملے سے گزارش ہے کہ جمعہ کو چھٹی کے بعد اسٹاف روم میں اجلاس میں شریک ہوں۔ سردیوں کی چھٹیوں کی ڈیوٹیاں اور دوسرے سمسٹر کی منصوبہ بندی کی جائے گی۔",
    },
    category: "meeting",
    audience: school(["teachers", "staff"]),
    at: ["2026-12-04", "13:00"],
    by: "principal",
  },
  {
    title: {
      en: "Second term date sheet for classes 6 to 10",
      ur: "کلاس 6 سے 10 کی دوسرے سمسٹر کی ڈیٹ شیٹ",
    },
    body: {
      en: "The date sheet for the second term exams of classes 6 to 10 is ready. The exams begin on Monday 8 February. Please check the timings and prepare your child.",
      ur: "کلاس 6 سے 10 کے دوسرے سمسٹر کے امتحانات کی ڈیٹ شیٹ تیار ہے۔ امتحانات پیر 8 فروری سے شروع ہوں گے۔ براہ کرم اوقات دیکھیں اور بچے کو تیار کریں۔",
    },
    category: "exam",
    audience: scoped(["parents", "students"], 6, 10),
    at: ["2026-12-08", "09:00"],
  },
  {
    title: {
      en: "Winter vacation from 22 December to 2 January",
      ur: "سردیوں کی چھٹیاں 22 دسمبر سے 2 جنوری تک",
    },
    body: {
      en: "The school will remain closed for the winter vacation from Tuesday 22 December to Saturday 2 January. Classes resume on Monday 4 January. Homework will be given in the diary.",
      ur: "سردیوں کی چھٹیوں کے لیے اسکول منگل 22 دسمبر سے ہفتہ 2 جنوری تک بند رہے گا۔ کلاسیں پیر 4 جنوری کو دوبارہ شروع ہوں گی۔ چھٹیوں کا کام ڈائری میں دیا جائے گا۔",
    },
    category: "holiday",
    priority: "important",
    pinned: true,
    audience: school(ALL),
    at: ["2026-12-10", "09:00"],
    expiresOn: "2027-01-02",
  },
  {
    title: { en: "Winter vacation homework", ur: "سردیوں کی چھٹیوں کا کام" },
    body: {
      en: "Homework for the winter vacation will be shared with the class on the last day before the break.",
      ur: "سردیوں کی چھٹیوں کا کام چھٹیوں سے پہلے آخری دن کلاس کو دیا جائے گا۔",
    },
    category: "general",
    audience: scoped(["parents", "students"], 1, 8),
    at: ["2026-12-13", "08:00"],
    created: ["2026-12-11", "15:00"],
  },
  {
    title: {
      en: "Annual day rehearsal schedule",
      ur: "سالانہ تقریب کی ریہرسل کا شیڈول",
    },
    body: {
      en: "Rehearsals for the annual day begin after the winter vacation.",
      ur: "سالانہ تقریب کی ریہرسل سردیوں کی چھٹیوں کے بعد شروع ہوگی۔",
    },
    category: "event",
    audience: school(["students", "teachers"]),
    at: null,
    created: ["2026-12-02", "14:00"],
  },
];

function seed(): Notice[] {
  let ref = 0;
  // A new school has not sent anything.
  return (tenantOf() === "new" ? [] : SEEDS).map((s, i) => {
    const by = s.by ?? "owner";
    const created = s.created
      ? atOf(...s.created)
      : atOf(...(s.at ?? [TODAY, "09:00"]));
    return {
      id: `n-${i + 1}`,
      ref: s.at ? ++ref : null,
      title: s.title,
      body: s.body,
      category: s.category,
      priority: s.priority ?? "normal",
      pinned: s.pinned ?? false,
      audience: s.audience,
      publishAt: s.at ? atOf(...s.at) : null,
      expiresOn: s.expiresOn ?? null,
      unpublishedAt: null,
      createdAt: created,
      createdBy: by,
      publishedBy: s.at ? by : null,
      editedAt: null,
    };
  });
}

function seedHistory(notices: Notice[], s: State): HistoryEvent[] {
  const out: HistoryEvent[] = [];
  const add = (
    n: Notice,
    action: HistoryEvent["action"],
    at: string,
    by: string,
  ) => out.push({ id: `h-${++s.seq}`, noticeId: n.id, at, by, action });
  for (const n of notices) {
    add(n, "created", n.createdAt, n.createdBy);
    if (n.publishAt && n.publishAt !== n.createdAt) {
      add(n, "scheduled", n.createdAt, n.createdBy);
      if (ms(n.publishAt) <= ms(atOf(TODAY, "23:59")))
        add(n, "published", n.publishAt, n.publishedBy ?? n.createdBy);
    } else if (n.publishAt)
      add(n, "published", n.publishAt, n.publishedBy ?? n.createdBy);
  }
  return out;
}

export const TEMPLATES: readonly Template[] = [
  {
    id: "holiday",
    category: "holiday",
    priority: "important",
    groups: ["parents", "students", "teachers", "staff"],
    title: { en: "School closed on [date]", ur: "[تاریخ] کو اسکول بند رہے گا" },
    body: {
      en: "The school will remain closed on [date] on account of [reason]. Classes resume on [date]. Please plan accordingly.",
      ur: "[وجہ] کے باعث [تاریخ] کو اسکول بند رہے گا۔ کلاسیں [تاریخ] کو دوبارہ شروع ہوں گی۔ براہ کرم اسی کے مطابق انتظام کریں۔",
    },
  },
  {
    id: "datesheet",
    category: "exam",
    priority: "important",
    groups: ["parents", "students"],
    title: {
      en: "Date sheet for the [exam name]",
      ur: "[امتحان کا نام] کی ڈیٹ شیٹ",
    },
    body: {
      en: "The date sheet for the [exam name] is ready. The exams begin on [date]. Students should reach school by [time] and bring their own stationery. Please prepare your child well.",
      ur: "[امتحان کا نام] کی ڈیٹ شیٹ تیار ہے۔ امتحانات [تاریخ] سے شروع ہوں گے۔ طلبہ [وقت] تک اسکول پہنچیں اور اپنا سٹیشنری کا سامان ساتھ لائیں۔ براہ کرم بچے کی اچھی تیاری کروائیں۔",
    },
  },
  {
    id: "fees",
    category: "fees",
    priority: "normal",
    groups: ["parents"],
    title: {
      en: "Fee reminder for [month]",
      ur: "[مہینے] کی فیس کی یاد دہانی",
    },
    body: {
      en: "This is a reminder that the fee for [month] is due. Please pay at the school office or through the bank at your earliest. If you have already paid, kindly ignore this notice.",
      ur: "یاد دہانی ہے کہ [مہینے] کی فیس واجب الادا ہے۔ براہ کرم جلد از جلد اسکول آفس یا بینک میں ادا کریں۔ اگر آپ ادا کر چکے ہیں تو اس نوٹس کو نظر انداز کر دیں۔",
    },
  },
  {
    id: "ptm",
    category: "meeting",
    priority: "normal",
    groups: ["parents"],
    title: {
      en: "Parent-teacher meeting on [date]",
      ur: "[تاریخ] کو والدین اور اساتذہ کی ملاقات",
    },
    body: {
      en: "A parent-teacher meeting will be held on [date] from [time] to [time]. Please meet your child's class teacher and collect the progress report.",
      ur: "[تاریخ] کو [وقت] سے [وقت] تک والدین اور اساتذہ کی ملاقات ہوگی۔ براہ کرم اپنے بچے کی کلاس ٹیچر سے ملیں اور پراگریس رپورٹ لے جائیں۔",
    },
  },
  {
    id: "staffMeeting",
    category: "meeting",
    priority: "normal",
    groups: ["teachers", "staff"],
    title: {
      en: "Staff meeting on [day] after school",
      ur: "[دن] کو چھٹی کے بعد اسٹاف میٹنگ",
    },
    body: {
      en: "All staff are requested to attend a meeting on [day] after school in the staff room. Agenda: [agenda].",
      ur: "تمام عملے سے گزارش ہے کہ [دن] کو چھٹی کے بعد اسٹاف روم میں اجلاس میں شریک ہوں۔ ایجنڈا: [ایجنڈا]۔",
    },
  },
];

export { LOW_READ_RATE };
