import type { Detail, Locale } from "@/lib/mock/notices-shared";
import { pick } from "@/lib/mock/notices-shared";
import type { SchoolBranding } from "@/lib/mock/school-profile-shared";

export type Letterhead = {
  school: SchoolBranding;
  now: string;
};

export type PrintLabels = {
  notice: string;
  circular: string;
  ref: string;
  date: string;
  to: string;
  subject: string;
  principal: string;
  audience: string;
  urdu: string;
};

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** The text of a notice in a language, with a note when it falls back to the other. */
export const textOf = (d: Pick<Detail, "title" | "body">, locale: string) => ({
  title: pick(d.title, locale).text,
  body: pick(d.body, locale).text,
});

/** Plain text to paste into a class WhatsApp group. */
export const shareText = (d: Detail, locale: string, school: string) => {
  const { title, body } = textOf(d, locale);
  return `*${title}*\n\n${body}\n\n— ${school}`;
};

export const whatsappHref = (text: string) =>
  `https://wa.me/?text=${encodeURIComponent(text)}`;

/** A4 portrait circular. Plain HTML in its own window, so no PDF library is needed. */
export function circularHtml(
  d: Detail,
  mode: Locale | "both",
  head: Letterhead,
  labels: PrintLabels,
  date: string,
  to: string,
  dir: "ltr" | "rtl",
  autoPrint = true,
) {
  const school = head.school;
  const names =
    mode === "both"
      ? [school.name, school.nameUr]
      : mode === "ur"
        ? [school.nameUr || school.name]
        : [school.name || school.nameUr];
  const lines =
    mode === "ur" && school.address.ur.length
      ? school.address.ur
      : school.address.en;
  const contact = [school.phone, school.email, school.website]
    .filter(Boolean)
    .join(" · ");
  const logo = school.logo
    ? `<img class="logo" src="${esc(school.logo)}" alt="" />`
    : "";
  const langs: Locale[] = mode === "both" ? ["en", "ur"] : [mode];
  const blocks = langs
    .filter((l) => (d.title[l] + d.body[l]).trim())
    .map((l) => {
      const rtl = l === "ur";
      return `<section dir="${rtl ? "rtl" : "ltr"}" lang="${l}">
<p class="subject"><b>${esc(labels.subject)}:</b> ${esc(d.title[l])}</p>
<p class="body">${esc(d.body[l])}</p></section>`;
    })
    .join('<hr class="rule" />');
  return `<!doctype html><html dir="${dir}"><head><meta charset="utf-8" />
<title>${esc(names.filter(Boolean)[0] ?? "")} · ${esc(labels.circular)}</title>
<style>
@page { size: A4 portrait; margin: 18mm; }
body { font: 12pt/1.6 system-ui, "Noto Nastaliq Urdu", "Noto Naskh Arabic", serif; margin: 0; }
header { text-align: center; border-bottom: 2px solid currentColor; padding-bottom: 8px; margin-bottom: 14px; }
header h1 { margin: 0; font-size: 20pt; } .logo { height: 56px; max-width: 160px; object-fit: contain; } header p { margin: 2px 0 0; }
.meta { display: flex; justify-content: space-between; gap: 12px; margin: 6px 0; }
.body { white-space: pre-wrap; margin: 10px 0 0; } .subject { margin: 14px 0 0; }
.rule { border: 0; border-top: 1px dashed currentColor; margin: 18px 0; }
.sign { margin-top: 48px; text-align: end; } .sign p { margin: 0; } .line { border-top: 1px solid currentColor; display: inline-block; min-width: 180px; padding-top: 4px; }
section[lang="ur"] { font-size: 14pt; line-height: 2; }
</style></head><body>
<header>${logo}${names
    .filter(Boolean)
    .map((n) => `<h1>${esc(n)}</h1>`)
    .join(
      "",
    )}${school.tagline ? `<p>${esc(school.tagline)}</p>` : ""}${lines.length ? `<p>${esc(lines.join(", "))}</p>` : ""}${contact ? `<p>${esc(contact)}</p>` : ""}<p><b>${esc(`${labels.notice} · ${labels.circular}`)}</b></p></header>
<div class="meta"><span>${esc(labels.ref)}: ${esc(d.ref === null ? "—" : `N-${String(d.ref).padStart(3, "0")}`)}</span><span>${esc(labels.date)}: ${esc(date)}</span></div>
<p><b>${esc(labels.to)}:</b> ${esc(to)}</p>
${blocks}
<div class="sign"><p class="line">${esc(school.signatory.name)}</p><p>${esc(labels.principal)}</p></div>
${autoPrint ? "<script>window.onload=function(){window.print()}</script>" : ""}
</body></html>`;
}

/** Opens the window now, while the click is still fresh, and fills it once the data is in. */
export function openWindow() {
  return window.open("", "_blank");
}
export function fillWindow(w: Window | null, html: string) {
  if (!w) return false;
  w.document.open();
  w.document.write(html);
  w.document.close();
  return true;
}
