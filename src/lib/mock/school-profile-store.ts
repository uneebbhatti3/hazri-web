// The school profile's in-memory store and seed. The API replaces this file.
// Two worlds: the school as seeded, and a freshly created school with only the required fields
// (MOCK_SCENARIO=empty), so every document can be checked without the optional ones.
import { now } from "./clock.ts";
import { OWNER_NAME } from "./roles-store.ts";
import { startsWithClasses, tenantOf } from "./tenant.ts";
import { getSchool, school as seed } from "./school.ts";
import {
  brandingOf,
  type Bank,
  type Profile,
  type SchoolBranding,
} from "./school-profile-shared.ts";

type World = {
  profile: Profile;
  /** The bank details that apply to challans of a month and later. */
  bankVersions: { fromMonth: string; bank: Bank }[];
};
type State = { main: World; minimal: World };
const g = globalThis as unknown as { __hazriSchoolProfile?: State };

const principalNow = () =>
  getSchool().staff.find((m) => m.id === "o-01")?.name ?? "Principal";

const EMPTY_BANK: Bank = {
  bankName: "",
  branch: "",
  accountTitle: "",
  accountNo: "",
  instruction: "",
};

/** Required fields only: the name, the city and the principal. */
function minimalProfile(): Profile {
  return {
    identity: {
      nameEn: seed.name,
      nameUr: "",
      shortName: "",
      tagline: "",
      logo: null,
      establishedYear: null,
      type: "private",
      genderMix: "co",
      medium: "english",
    },
    contact: {
      addressEn: [],
      addressUr: [],
      area: "",
      city: seed.city,
      province: "punjab",
      postalCode: "",
      phone: "",
      phone2: "",
      whatsapp: "",
      email: "",
      website: "",
      officeHours: "",
    },
    leadership: {
      owner: "",
      principal: principalNow(),
      principalTitle: "principal",
      signatoryName: "",
      signatoryTitle: "",
      vicePrincipal: "",
    },
    academic: {
      levels: ["primary"],
      classesFrom: 1,
      classesTo: 10,
      startMonth: 4,
      terms: [],
      offDays: [0],
    },
    registration: {
      registrationNo: "",
      authority: "",
      board: "none",
      boardCode: "",
      ntn: "",
    },
    bank: { ...EMPTY_BANK },
  };
}

/** The school as it is seeded. Everything is fictional. Three checklist items are missing: logo, Urdu name, year established. */
function seedProfile(): Profile {
  const p = minimalProfile();
  return {
    identity: {
      ...p.identity,
      shortName: "Al-Noor",
      tagline: "Knowledge, character, service",
      medium: "both",
    },
    contact: {
      ...p.contact,
      addressEn: ["12-B, Canal Bank Road"],
      area: "Muslim Town",
      postalCode: "54700",
      phone: "042-35761234",
      whatsapp: "0300-1234567",
      email: "office@alnoor-school.example.com",
      website: "https://alnoor-school.example.com",
      officeHours: "Monday to Saturday, 8:00 am to 2:00 pm",
    },
    leadership: { ...p.leadership, owner: OWNER_NAME },
    academic: {
      ...p.academic,
      levels: ["primary", "middle", "secondary"],
      terms: [
        { id: "t1", name: "Term 1", start: "2026-04-01", end: "2026-09-30" },
        { id: "t2", name: "Term 2", start: "2026-10-01", end: "2027-03-31" },
      ],
    },
    registration: {
      registrationNo: "LHR/PVT/2009/04417",
      authority: "Directorate of Private Institutions, Punjab",
      board: "lahore",
      boardCode: "BL-0231",
      ntn: "1234567-8",
    },
    bank: {
      bankName: "Example Bank Ltd",
      branch: "Muslim Town Branch, Lahore",
      accountTitle: "Al-Noor Grammar School",
      accountNo: "PK36EXMP0000001234567890",
      instruction:
        "Deposit the amount at any branch and bring the stamped bank copy to the school office.",
    },
  };
}

/** A new school has no school record yet: setup writes it. One whose setup is finished has its required fields. */
function newSchoolProfile(): Profile {
  const p = minimalProfile();
  const done = startsWithClasses();
  p.identity.nameEn = done ? "Sunrise Public School" : "";
  p.contact.city = done ? "Lahore" : "";
  p.contact.phone = done ? "042-35761234" : "";
  p.leadership.principal = "";
  p.leadership.owner = OWNER_NAME;
  p.academic.terms = [];
  return p;
}

function state(): State {
  if (!g.__hazriSchoolProfile) {
    const main = tenantOf() === "new" ? newSchoolProfile() : seedProfile();
    const minimal = minimalProfile();
    g.__hazriSchoolProfile = {
      main: {
        profile: main,
        bankVersions: [{ fromMonth: "0000-00", bank: main.bank }],
      },
      minimal: {
        profile: minimal,
        bankVersions: [{ fromMonth: "0000-00", bank: minimal.bank }],
      },
    };
  }
  return g.__hazriSchoolProfile;
}

/** The world the session sees. */
export function world(): World {
  const empty =
    process.env.NODE_ENV === "development" &&
    process.env.MOCK_SCENARIO === "empty";
  return empty ? state().minimal : state().main;
}

export const profileNow = () => world().profile;

/** The branding every document and the shell read. Not gated: every role's documents show it. */
export const brandingNow = (): SchoolBranding => brandingOf(world().profile);

export const currentMonth = () => now().date.slice(0, 7);

/** The bank details printed on a challan of this month. */
export function bankForMonth(month: string): Bank | null {
  const versions = world().bankVersions;
  let hit: Bank | null = null;
  for (const v of versions) if (v.fromMonth <= month) hit = v.bank;
  return hit && hit.accountNo ? hit : null;
}

/** A copy of the school profile; the returned function puts it back. Onboarding rolls back with it. */
export function snapshotProfile() {
  const w = world();
  const saved = structuredClone({ profile: w.profile, bank: w.bankVersions });
  return () => {
    w.profile = saved.profile;
    w.bankVersions = saved.bank;
  };
}
