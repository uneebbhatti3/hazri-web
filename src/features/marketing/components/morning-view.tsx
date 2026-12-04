import { Reveal } from "@/components/motion/reveal";
import { useFormatter, useTranslations } from "next-intl";

import { Tick } from "@/components/shared/tick";

import { SAMPLE_CLASSES, SAMPLE_DUES } from "../fixtures/school";

export function MorningView() {
  const t = useTranslations("Principals.morning");
  const ledger = useTranslations("Ledger");
  const format = useFormatter();
  const marked = SAMPLE_CLASSES.filter((row) => row.present !== null);

  return (
    <div>
      <div className="bg-background grid rounded-lg border lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0 p-5">
          <p className="mb-4 font-medium">
            {t("summary", {
              marked: marked.length,
              total: SAMPLE_CLASSES.length,
            })}
          </p>
          <Reveal effect="grow">
            <table className="w-full">
              <caption className="text-muted-foreground pb-2 text-start">
                {t("caption")}
              </caption>
              <thead>
                <tr className="border-b">
                  <th scope="col" className="py-2 pe-3 text-start font-medium">
                    {t("class")}
                  </th>
                  <th scope="col" className="py-2 text-start font-medium">
                    {t("present")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_CLASSES.map((row) => (
                  <tr key={row.name} className="h-14 border-b last:border-b-0">
                    <th scope="row" className="pe-3 text-start font-semibold">
                      <bdi dir="ltr">{row.name}</bdi>
                    </th>
                    <td>
                      {row.present === null ? (
                        <span className="text-warning font-medium">
                          {t("notMarked")}
                        </span>
                      ) : (
                        <div className="flex flex-col gap-1">
                          <span className="flex items-center gap-2">
                            <Tick className="text-success size-4" />
                            {t("count", {
                              present: row.present,
                              total: row.total,
                            })}
                          </span>
                          <svg
                            aria-hidden="true"
                            viewBox={`0 0 ${row.total} 1`}
                            preserveAspectRatio="none"
                            className="bg-muted h-1.5 w-full rtl:-scale-x-100"
                          >
                            <rect
                              data-grow=""
                              width={row.present}
                              height="1"
                              className="fill-primary"
                            />
                          </svg>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
        <div className="bg-muted flex flex-col gap-6 border-t p-5 lg:border-s lg:border-t-0">
          <div>
            <h2 className="text-muted-foreground">{t("duesTitle")}</h2>
            <p className="text-2xl font-semibold">
              <bdi dir="ltr">
                {ledger("money", {
                  amount: format.number(SAMPLE_DUES.paisa / 100),
                })}
              </bdi>
            </p>
            <p>{t("duesStudents", { count: SAMPLE_DUES.students })}</p>
          </div>
          <div>
            <h2 className="text-muted-foreground">{t("noticesTitle")}</h2>
            <ul className="mt-2 flex flex-col gap-2">
              <li className="border-t pt-2">{t("noticeOne")}</li>
              <li className="border-t pt-2">{t("noticeTwo")}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
