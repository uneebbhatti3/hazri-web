import { Reveal } from "@/components/motion/reveal";
import { useTranslations } from "next-intl";

const NODES = ["setup", "people", "daily", "views"] as const;

/** How the parts fit together. Text is real HTML; the connectors are SVG. */
export function FlowDiagram() {
  const t = useTranslations("Features.flow");

  return (
    <figure>
      <Reveal as="ol" group className="flex flex-col items-stretch lg:flex-row">
        {NODES.map((node, index) => (
          <li
            key={node}
            className="flex flex-1 flex-col items-center lg:flex-row"
          >
            {index > 0 ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 40 24"
                className="text-primary h-6 w-10 shrink-0 rotate-90 lg:rotate-0 lg:rtl:rotate-180"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M2 12h34M28 5l8 7-8 7" />
              </svg>
            ) : null}
            <div className="bg-background border-input w-full self-stretch rounded-md border p-4">
              <p className="font-semibold">{t(`${node}.title`)}</p>
              <p className="text-muted-foreground mt-1 text-sm [&:lang(ur)]:text-base">
                {t(`${node}.body`)}
              </p>
            </div>
          </li>
        ))}
      </Reveal>
      <figcaption className="mt-4">{t("caption")}</figcaption>
    </figure>
  );
}
