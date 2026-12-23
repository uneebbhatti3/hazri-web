import { z } from "zod";

// Messages are keys in the "Roles.errors" namespace.
const text = (max: number) =>
  z.string().trim().min(1, "required").max(max, "tooLong");

export const createRoleSchema = z.object({
  name: text(60),
  description: z.string().trim().max(200, "tooLong"),
  from: z.string().min(1),
});
export type CreateRoleInput = z.infer<typeof createRoleSchema>;

export const renameRoleSchema = z.object({
  name: text(60),
  description: z.string().trim().max(200, "tooLong"),
});
export type RenameRoleInput = z.infer<typeof renameRoleSchema>;

export const inviteSchema = z
  .object({
    staffId: z.string(),
    name: z.string().trim().max(80, "tooLong"),
    email: z
      .string()
      .trim()
      .min(1, "required")
      .regex(/^\S+@\S+\.\S+$/, "email"),
    roleId: z.string().min(1, "required"),
    acknowledgeOwner: z.boolean(),
  })
  .refine((v) => v.staffId !== "" || v.name !== "", {
    path: ["name"],
    message: "required",
  })
  .refine((v) => v.roleId !== "owner" || v.acknowledgeOwner, {
    path: ["acknowledgeOwner"],
    message: "needsAck",
  });
export type InviteInput = z.infer<typeof inviteSchema>;

export const changeRoleSchema = z
  .object({
    roleId: z.string().min(1, "required"),
    acknowledgeOwner: z.boolean(),
  })
  .refine((v) => v.roleId !== "owner" || v.acknowledgeOwner, {
    path: ["acknowledgeOwner"],
    message: "needsAck",
  });
export type ChangeRoleInput = z.infer<typeof changeRoleSchema>;
