import { useTranslations } from "next-intl";

import { StatusChip } from "./status-chip";

const COLUMNS = ["building", "next", "later"] as const;

export function Roadmap() {
  const t = useTranslations("Roadmap");

  return (
    <dl className="grid border-t md:grid-cols-3">
      {COLUMNS.map((phase) => (
        <div
          key={phase}
          className="border-b py-5 md:border-e md:px-5 md:first:ps-0 md:last:border-e-0"
        >
          <dt>
            <StatusChip phase={phase} />
          </dt>
          <dd className="mt-3">{t(phase)}</dd>
        </div>
      ))}
    </dl>
  );
}
