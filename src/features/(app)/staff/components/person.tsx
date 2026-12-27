import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Link } from "@/i18n/navigation";

import { initials, profileHref } from "../lib/params";

/** A person's initials, name and optional second line, linking to their profile. */
export function Person({
  id,
  name,
  detail,
}: {
  id: string;
  name: string;
  detail?: string;
}) {
  return (
    <Link
      href={profileHref(id)}
      className="focus-visible:ring-ring flex items-center gap-3 rounded-md focus-visible:ring-2 focus-visible:outline-none"
    >
      <Avatar>
        <AvatarFallback>{initials(name)}</AvatarFallback>
      </Avatar>
      <span className="grid">
        <span className="font-medium hover:underline">{name}</span>
        {detail ? (
          <span className="text-muted-foreground text-xs">{detail}</span>
        ) : null}
      </span>
    </Link>
  );
}
