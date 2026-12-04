import messages from "../../../messages/en.json";

import { siteConfig, siteFlags } from "@/config/site";

type PageId = keyof typeof messages.Metadata.pages;

// The llms.txt format (llmstxt.org): a title, a summary, then sections of links.
const SECTIONS: { title: string; pages: [PageId, string][] }[] = [
  {
    title: "Features",
    pages: [
      ["features", "/features"],
      ["attendance", "/features/attendance"],
      ["fees", "/features/fees"],
      ["exams", "/features/exams"],
      ["students", "/features/students"],
      ["timetable", "/features/timetable"],
      ["notices", "/features/notices"],
      ["parentApp", "/features/parent-app"],
    ],
  },
  {
    title: "Who it is for",
    pages: [
      ["owners", "/for/owners"],
      ["teachers", "/for/teachers"],
      ["adminStaff", "/for/admin-staff"],
    ],
  },
  {
    title: "Company",
    pages: [
      ["about", "/about"],
      ["security", "/security"],
      ["contact", "/contact"],
      ...(siteFlags.pricingPublished
        ? ([["pricing", "/pricing"]] as [PageId, string][])
        : []),
    ],
  },
  ...(siteFlags.legalPublished
    ? [
        {
          title: "Optional",
          pages: [
            ["privacy", "/privacy"],
            ["terms", "/terms"],
          ] as [PageId, string][],
        },
      ]
    : []),
];

export function GET() {
  const { name, url, contact } = siteConfig;
  const meta = messages.Metadata;
  const lines = [
    `# ${name}`,
    "",
    `> ${meta.title.replace("{name}", name)}. ${meta.description}`,
    "",
    `${name} is school management software for schools in Pakistan, based in Lahore. Every page is available in English and in Urdu: Urdu pages live under ${url}/ur. To book a demo, email ${contact.hello}. Report security problems to ${contact.security}.`,
    "",
    `- [Home](${url}/): ${meta.description}`,
    ...SECTIONS.flatMap(({ title, pages }) => [
      "",
      `## ${title}`,
      "",
      ...pages.map(([id, path]) => {
        const page = meta.pages[id];
        return `- [${page.title}](${url}${path}): ${page.description}`;
      }),
    ]),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
