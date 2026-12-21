"use client";

import dynamic from "next/dynamic";

// The marks sheet and the card preview are heavy and used by few visits, so each loads when its link is opened.
const MarksEntry = dynamic(() => import("./marks-sheet"), { ssr: false });
const CardSheet = dynamic(() => import("./card-sheet"), { ssr: false });

/** The sheets a link asked for: ?entry=<section>:<subject> and ?card=<student>. */
export function Overlays({
  examId,
  entry,
  card,
}: {
  examId: string;
  entry: { sectionId: string; subject: string } | null;
  card: string;
}) {
  return (
    <>
      {entry ? (
        <MarksEntry
          key={`${entry.sectionId}:${entry.subject}`}
          examId={examId}
          sectionId={entry.sectionId}
          subject={entry.subject}
        />
      ) : null}
      {card ? <CardSheet key={card} examId={examId} pupilId={card} /> : null}
    </>
  );
}
