import type { ReactNode } from "react";

/**
 * Rich-text tags for two-tone headlines. In messages, `<hl>` marks the phrase
 * in blue and `<soft>` the half in the grey subtle-heading tone.
 */
export const twoTone = {
  hl: (chunks: ReactNode) => <span className="text-primary">{chunks}</span>,
  soft: (chunks: ReactNode) => (
    <span className="text-subtle-heading">{chunks}</span>
  ),
  br: () => <br />,
};
