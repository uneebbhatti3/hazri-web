/** Cells that start with = + - or @ could run as a formula in a spreadsheet, so they get a leading quote. */
const cell = (v: string | number) => {
  const text = String(v);
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export const toCsv = (rows: (string | number)[][]) =>
  rows.map((r) => r.map(cell).join(",")).join("\r\n");

/** Saves a CSV in the browser. */
export function downloadCsv(name: string, rows: (string | number)[][]) {
  const blob = new Blob(["\ufeff", toCsv(rows)], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
