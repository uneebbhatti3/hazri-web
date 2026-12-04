import { notFound } from "next/navigation";

// Sends unknown paths to the translated 404 inside the marketing layout.
// Cache Components needs at least one value to prerender.
export function generateStaticParams() {
  return [{ rest: ["not-found"] }];
}

export default function UnknownPage() {
  notFound();
}
