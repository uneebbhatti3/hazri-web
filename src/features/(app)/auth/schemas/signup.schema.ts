import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email(),
  // The API accepts 8 to 128 characters.
  password: z.string().min(8).max(128),
});

export type SignupInput = z.infer<typeof signupSchema>;
