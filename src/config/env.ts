import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
  NEXT_PUBLIC_APP_URL: z.url(),
  // The pilot form posts to the API only when this is "true".
  NEXT_PUBLIC_LEADS_ENABLED: z.enum(["true", "false"]).default("false"),
});

// NEXT_PUBLIC_* variables must be referenced statically so Next.js can inline
// them into the client bundle. Do not replace this with process.env spreading.
export const env = schema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_LEADS_ENABLED: process.env.NEXT_PUBLIC_LEADS_ENABLED,
});
