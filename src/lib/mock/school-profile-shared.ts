// The school's own record: types, validation, completeness and the branding read model.
// Pure functions with no imports from the mock layer, so the form checks the same rules as the server.

export const SECTIONS = [
  "identity",
  "contact",
  "leadership",
  "academic",
  "registration",
  "bank",
] as const;
export type SectionId = (typeof SECTIONS)[number];
/** Sections whose values never leave the server without their own key. */
export const SENSITIVE_SECTIONS: readonly SectionId[] = [
  "registration",
  "bank",
];

export const SCHOOL_TYPES = ["private", "trust", "society"] as const;
export const GENDER_MIX = ["boys", "girls", "co"] as const;
export const MEDIA = ["english", "urdu", "both"] as const;
export const LEVELS = ["preschool", "primary", "middle", "secondary"] as const;
export const PROVINCES = [
  "punjab",
  "sindh",
  "kp",
  "balochistan",
  "islamabad",
  "gb",
  "ajk",
] as const;
export const BOARDS = [
  "none",
  "lahore",
  "gujranwala",
  "rawalpindi",
  "faisalabad",
  "multan",
  "fbise",
] as const;
export const TITLES = [
  "principal",
  "headmaster",
  "headmistress",
  "vicePrincipal",
  "chairperson",
  "owner",
] as const;

export type Level = (typeof LEVELS)[number];
export type Title = (typeof TITLES)[number];

export const NAME_MAX = 120;
export const TEXT_MAX = 200;
export const LOGO_MAX_BYTES = 1024 * 1024;
export const MAX_TERMS = 6;

export type Identity = {
  nameEn: string;
  nameUr: string;
  shortName: string;
  tagline: string;
  /** A data URL in the mock; a file in object storage once there is a backend. */
  logo: string | null;
  establishedYear: number | null;
  type: (typeof SCHOOL_TYPES)[number];
  genderMix: (typeof GENDER_MIX)[number];
  medium: (typeof MEDIA)[number];
};
export type Contact = {
  addressEn: string[];
  addressUr: string[];
  area: string;
  city: string;
  province: (typeof PROVINCES)[number];
  postalCode: string;
  phone: string;
  phone2: string;
  whatsapp: string;
  email: string;
  website: string;
  officeHours: string;
};
export type Leadership = {
  owner: string;
  principal: string;
  principalTitle: Title;
  /** Empty means the principal signs. */
  signatoryName: string;
  signatoryTitle: Title | "";
  vicePrincipal: string;
};
export type Term = { id: string; name: string; start: string; end: string };
export type Academic = {
  levels: Level[];
  classesFrom: number;
  classesTo: number;
  /** 1 to 12. April for this school. */
  startMonth: number;
  terms: Term[];
  /** 0 is Sunday. */
  offDays: number[];
};
export type Registration = {
  registrationNo: string;
  authority: string;
  board: (typeof BOARDS)[number];
  boardCode: string;
  ntn: string;
};
export type Bank = {
  bankName: string;
  branch: string;
  accountTitle: string;
  accountNo: string;
  instruction: string;
};

export type Profile = {
  identity: Identity;
  contact: Contact;
  leadership: Leadership;
  academic: Academic;
  registration: Registration;
  bank: Bank;
};
export type SectionData = {
  identity: Identity;
  contact: Contact;
  leadership: Leadership;
  academic: Academic;
  registration: Registration;
  bank: Bank;
};

// ---------------------------------------------------------------------------
// Branding: only what documents and the shell need. Never registration, NTN or bank.
// ---------------------------------------------------------------------------

export type SchoolBranding = {
  name: string;
  nameUr: string;
  shortName: string;
  tagline: string;
  logo: string | null;
  address: { en: string[]; ur: string[] };
  city: string;
  phone: string;
  email: string;
  website: string;
  signatory: { name: string; title: Title };
};

export const signatoryOf = (l: Leadership) => ({
  name: l.signatoryName.trim() || l.principal,
  title: (l.signatoryTitle || l.principalTitle) as Title,
});

function block(lines: string[], c: Contact) {
  const place = [c.area, c.city].filter(Boolean).join(", ");
  const last = [place, c.postalCode].filter(Boolean).join(" ");
  return [...lines.map((l) => l.trim()), last].filter(Boolean);
}

export function brandingOf(p: Profile): SchoolBranding {
  const i = p.identity;
  return {
    name: i.nameEn,
    nameUr: i.nameUr,
    shortName: i.shortName || i.nameEn,
    tagline: i.tagline,
    logo: i.logo,
    address: {
      en: block(p.contact.addressEn, p.contact),
      ur: p.contact.addressUr.some((l) => l.trim())
        ? block(p.contact.addressUr, p.contact)
        : [],
    },
    city: p.contact.city,
    phone: p.contact.phone,
    email: p.contact.email,
    website: p.contact.website,
    signatory: signatoryOf(p.leadership),
  };
}

/** The name in the reader's language, falling back to the other one. */
export const nameFor = (b: SchoolBranding, locale: string) =>
  locale === "ur" ? b.nameUr || b.name : b.name || b.nameUr;
export const addressFor = (b: SchoolBranding, locale: string) =>
  locale === "ur" && b.address.ur.length ? b.address.ur : b.address.en;

// ---------------------------------------------------------------------------
// Completeness: derived, never stored
// ---------------------------------------------------------------------------

export const COMPLETENESS_ITEMS = [
  "logo",
  "urduName",
  "established",
  "registration",
  "board",
  "bank",
  "signatory",
  "contact",
  "terms",
] as const;
export type CompletenessId = (typeof COMPLETENESS_ITEMS)[number];
export const ITEM_SECTION: Record<CompletenessId, SectionId> = {
  logo: "identity",
  urduName: "identity",
  established: "identity",
  registration: "registration",
  board: "registration",
  bank: "bank",
  signatory: "leadership",
  contact: "contact",
  terms: "academic",
};
export type Completeness = {
  items: { id: CompletenessId; section: SectionId; complete: boolean }[];
  percent: number;
};

export function completenessOf(p: Profile): Completeness {
  const sig = signatoryOf(p.leadership);
  const done: Record<CompletenessId, boolean> = {
    logo: !!p.identity.logo,
    urduName: !!p.identity.nameUr.trim(),
    established: p.identity.establishedYear !== null,
    registration: !!p.registration.registrationNo.trim(),
    board: p.registration.board !== "none" && !!p.registration.board,
    bank:
      !!p.bank.bankName.trim() &&
      !!p.bank.accountTitle.trim() &&
      !!p.bank.accountNo.trim(),
    signatory: !!sig.name.trim(),
    contact: !!p.contact.phone.trim() && !!p.contact.email.trim(),
    terms: p.academic.terms.length > 0,
  };
  const items = COMPLETENESS_ITEMS.map((id) => ({
    id,
    section: ITEM_SECTION[id],
    complete: done[id],
  }));
  return {
    items,
    percent: Math.round(
      (items.filter((i) => i.complete).length / items.length) * 100,
    ),
  };
}

// ---------------------------------------------------------------------------
// Masking and diffs
// ---------------------------------------------------------------------------

/** "•••• 1234": the last four characters only. */
export const maskTail = (v: string, keep = 4) =>
  !v ? "" : `•••• ${v.slice(-keep)}`;

const MASKED_FIELDS = new Set(["registrationNo", "ntn", "accountNo"]);
export type Change = { field: string; before: string; after: string };

const show = (field: string, v: unknown): string => {
  if (v === null || v === undefined || v === "") return "";
  if (field === "logo") return "set";
  if (Array.isArray(v))
    return v
      .map((x) =>
        typeof x === "object" && x
          ? `${(x as Term).name} ${(x as Term).start}–${(x as Term).end}`
          : String(x),
      )
      .join(field.startsWith("address") ? " / " : ", ");
  const text = String(v);
  return MASKED_FIELDS.has(field) ? maskTail(text) : text;
};

/** The changed fields of a section, with sensitive values masked. */
export function diffSection(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
): Change[] {
  const out: Change[] = [];
  for (const field of Object.keys(after)) {
    const b = show(field, before[field]);
    const a = show(field, after[field]);
    if (JSON.stringify(before[field]) !== JSON.stringify(after[field]))
      out.push({ field, before: b, after: a });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export type Errors = Record<string, string>;
export type Checked<T> = { ok: true; value: T } | { ok: false; errors: Errors };

/** 03XX-XXXXXXX for mobiles, 0AA-XXXXXXX style for landlines. Accepts +92 forms. Null when invalid. */
export function normalizePhone(raw: string, mobileOnly = false): string | null {
  let d = raw.replace(/[\s\-().]/g, "");
  if (d.startsWith("+92")) d = `0${d.slice(3)}`;
  else if (d.startsWith("0092")) d = `0${d.slice(4)}`;
  else if (/^92\d{10}$/.test(d)) d = `0${d.slice(2)}`;
  if (!/^\d+$/.test(d)) return null;
  if (/^03\d{9}$/.test(d)) return `${d.slice(0, 4)}-${d.slice(4)}`;
  if (mobileOnly) return null;
  if (/^0[2-9]\d{8,9}$/.test(d)) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isEmail = (v: string) => EMAIL.test(v);
export function isHttps(v: string) {
  try {
    return new URL(v).protocol === "https:";
  } catch {
    return false;
  }
}
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The academic year (its first calendar year) a date falls in. */
export const yearOf = (date: string, startMonth: number) => {
  const y = Number(date.slice(0, 4));
  return Number(date.slice(5, 7)) >= startMonth ? y : y - 1;
};

export function checkTerms(terms: Term[], startMonth: number): Errors {
  const errors: Errors = {};
  const valid = terms.filter((t) => DATE.test(t.start) && DATE.test(t.end));
  terms.forEach((t, i) => {
    if (!t.name.trim()) errors[`terms.${i}.name`] = "required";
    if (!DATE.test(t.start) || !DATE.test(t.end)) {
      errors[`terms.${i}.start`] = "required";
      return;
    }
    if (t.end < t.start) errors[`terms.${i}.end`] = "termOrder";
    else if (yearOf(t.start, startMonth) !== yearOf(t.end, startMonth))
      errors[`terms.${i}.end`] = "termOutside";
  });
  if (valid.length > 0) {
    const year = yearOf(valid[0]!.start, startMonth);
    terms.forEach((t, i) => {
      if (
        DATE.test(t.start) &&
        yearOf(t.start, startMonth) !== year &&
        !errors[`terms.${i}.start`]
      )
        errors[`terms.${i}.start`] = "termOutside";
    });
  }
  terms.forEach((a, i) =>
    terms.forEach((b, j) => {
      if (j <= i || !DATE.test(a.start) || !DATE.test(b.start)) return;
      if (a.start <= b.end && b.start <= a.end && !errors[`terms.${j}.start`])
        errors[`terms.${j}.start`] = "termOverlap";
    }),
  );
  return errors;
}

/** The logo must be a PNG, JPEG or WebP image of at most 1 MB. SVG is refused: it can carry scripts. */
export function checkLogo(dataUrl: string): "logoType" | "logoSize" | null {
  const m =
    /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(
      dataUrl,
    );
  if (!m) return "logoType";
  const bytes = Math.floor((m[2]!.length * 3) / 4);
  if (bytes > LOGO_MAX_BYTES) return "logoSize";
  const head = atob(m[2]!.slice(0, 16));
  const code = (i: number) => head.charCodeAt(i);
  const png = code(0) === 0x89 && head.slice(1, 4) === "PNG";
  const jpeg = code(0) === 0xff && code(1) === 0xd8;
  const webp = head.slice(0, 4) === "RIFF" && head.slice(8, 12) === "WEBP";
  const ok =
    (m[1] === "image/png" && png) ||
    (m[1] === "image/jpeg" && jpeg) ||
    (m[1] === "image/webp" && webp);
  return ok ? null : "logoType";
}

export type Context = { currentYear: number };

const long = (v: string, max = TEXT_MAX) => v.length > max;
const req = (e: Errors, k: string, v: string) => {
  if (!v.trim()) e[k] = "required";
};

type Input = { [K in SectionId]: SectionData[K] };

export function validateSection<S extends SectionId>(
  section: S,
  input: Input[S],
  ctx: Context,
): Checked<Input[S]> {
  const e: Errors = {};
  let value: unknown = input;
  if (section === "identity") {
    const v = { ...(input as Identity) };
    req(e, "nameEn", v.nameEn);
    if (long(v.nameEn, NAME_MAX) || long(v.nameUr, NAME_MAX))
      e.nameEn = "tooLong";
    if (long(v.shortName, 40)) e.shortName = "tooLong";
    if (long(v.tagline)) e.tagline = "tooLong";
    if (
      v.establishedYear !== null &&
      (!Number.isInteger(v.establishedYear) ||
        v.establishedYear < 1900 ||
        v.establishedYear > ctx.currentYear)
    )
      e.establishedYear = "year";
    if (v.logo) {
      const bad = checkLogo(v.logo);
      if (bad) e.logo = bad;
    }
    if (!SCHOOL_TYPES.includes(v.type)) e.type = "invalid";
    value = {
      ...v,
      nameEn: v.nameEn.trim(),
      nameUr: v.nameUr.trim(),
      shortName: v.shortName.trim(),
    };
  } else if (section === "contact") {
    const v = { ...(input as Contact) };
    req(e, "city", v.city);
    const phone = v.phone.trim() ? normalizePhone(v.phone) : "";
    if (phone === null) e.phone = "phone";
    else v.phone = phone;
    const phone2 = v.phone2.trim() ? normalizePhone(v.phone2) : "";
    if (phone2 === null) e.phone2 = "phone";
    else v.phone2 = phone2;
    const wa = v.whatsapp.trim() ? normalizePhone(v.whatsapp, true) : "";
    if (wa === null) e.whatsapp = "whatsapp";
    else v.whatsapp = wa;
    v.email = v.email.trim();
    if (v.email && !isEmail(v.email)) e.email = "email";
    v.website = v.website.trim();
    if (v.website && !isHttps(v.website)) e.website = "website";
    if (v.addressEn.some((l) => long(l)) || v.addressUr.some((l) => long(l)))
      e.addressEn = "tooLong";
    if (long(v.officeHours)) e.officeHours = "tooLong";
    value = {
      ...v,
      addressEn: v.addressEn.map((l) => l.trim()).filter(Boolean),
      addressUr: v.addressUr.map((l) => l.trim()).filter(Boolean),
    };
  } else if (section === "leadership") {
    const v = { ...(input as Leadership) };
    req(e, "principal", v.principal);
    for (const k of [
      "owner",
      "principal",
      "signatoryName",
      "vicePrincipal",
    ] as const)
      if (long(v[k], NAME_MAX)) e[k] = "tooLong";
    // A signatory with no title falls back to the principal's title; a title alone is meaningless.
    if (!v.signatoryName.trim()) v.signatoryTitle = "";
    value = v;
  } else if (section === "academic") {
    const v = { ...(input as Academic) };
    if (v.levels.length === 0) e.levels = "levels";
    if (
      !Number.isInteger(v.classesFrom) ||
      !Number.isInteger(v.classesTo) ||
      v.classesFrom < 1 ||
      v.classesTo > 12 ||
      v.classesFrom > v.classesTo
    )
      e.classesTo = "classesRange";
    if (
      !Number.isInteger(v.startMonth) ||
      v.startMonth < 1 ||
      v.startMonth > 12
    )
      e.startMonth = "invalid";
    if (v.terms.length > MAX_TERMS) e.terms = "tooMany";
    Object.assign(e, checkTerms(v.terms, v.startMonth));
    value = {
      ...v,
      terms: v.terms.map((t) => ({ ...t, name: t.name.trim() })),
      offDays: [...new Set(v.offDays)].sort(),
    };
  } else if (section === "registration") {
    const v = { ...(input as Registration) };
    for (const k of [
      "registrationNo",
      "authority",
      "boardCode",
      "ntn",
    ] as const)
      if (long(v[k])) e[k] = "tooLong";
    if (v.ntn.trim() && !/^[0-9-]{5,15}$/.test(v.ntn.trim())) e.ntn = "ntn";
    value = {
      ...v,
      registrationNo: v.registrationNo.trim(),
      ntn: v.ntn.trim(),
    };
  } else {
    const v = { ...(input as Bank) };
    for (const k of [
      "bankName",
      "branch",
      "accountTitle",
      "accountNo",
      "instruction",
    ] as const)
      if (long(v[k], k === "instruction" ? 400 : TEXT_MAX)) e[k] = "tooLong";
    const filled = [v.bankName, v.accountTitle, v.accountNo].some((x) =>
      x.trim(),
    );
    if (filled) {
      req(e, "bankName", v.bankName);
      req(e, "accountTitle", v.accountTitle);
      req(e, "accountNo", v.accountNo);
    }
    const acct = v.accountNo.replace(/\s/g, "");
    if (acct && !/^[A-Za-z0-9-]{6,34}$/.test(acct)) e.accountNo = "account";
    value = { ...v, accountNo: acct.toUpperCase() };
  }
  return Object.keys(e).length
    ? { ok: false, errors: e }
    : { ok: true, value: value as Input[S] };
}

export type MutationResult =
  { ok: true } | { ok: false; error: string; errors?: Errors };

export type AtGlance = {
  sections: number;
  students: number;
  teachers: number;
  staff: number;
};
export type ChallanHeader = {
  school: SchoolBranding;
  /** The bank details each challan month prints, or null when none are on file. */
  banks: Record<string, Bank | null>;
};
export type HistoryItem = {
  id: string;
  at: string;
  actorName: string;
  section: SectionId;
  changes: Change[];
};
