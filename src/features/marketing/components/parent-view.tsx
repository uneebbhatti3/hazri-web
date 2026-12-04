import { useFormatter, useTranslations } from "next-intl";

import { PhoneFrame } from "./phone-frame";
import { PreviewCaption } from "./preview-caption";
import { StatusMark } from "./status-mark";

const CHILDREN = [
  { id: "s2", status: "present", paisa: 200_000 },
  { id: "s3", status: "late", paisa: 0 },
] as const;

export function ParentView() {
  const t = useTranslations("Parents.phone");
  const register = useTranslations("Register");
  const ledger = useTranslations("Ledger");
  const format = useFormatter();

  return (
    <div>
      <PhoneFrame>
        <div className="flex flex-col gap-4 p-4">
          <h2 className="text-lg font-semibold">{t("title")}</h2>
          {CHILDREN.map((child) => (
            <article key={child.id} className="bg-background rounded-lg border">
              <h3 className="border-b px-4 py-3 font-semibold">
                <bdi>{register(`names.${child.id}`)}</bdi>
              </h3>
              <dl className="px-4">
                <div className="flex justify-between gap-3 border-b py-3">
                  <dt className="text-muted-foreground">{t("today")}</dt>
                  <dd className="flex items-center gap-2 font-medium">
                    <StatusMark status={child.status} />
                    {register(`statuses.${child.status}`)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 py-3">
                  <dt className="text-muted-foreground">{t("due")}</dt>
                  <dd className="font-medium">
                    <bdi dir="ltr">
                      {ledger("money", {
                        amount: format.number(child.paisa / 100),
                      })}
                    </bdi>
                  </dd>
                </div>
              </dl>
            </article>
          ))}
          <div className="border-highlight border-s-4 ps-3">
            <h3 className="font-semibold">{t("noticeTitle")}</h3>
            <p>{t("notice")}</p>
          </div>
        </div>
      </PhoneFrame>
      <PreviewCaption className="text-center" />
    </div>
  );
}
