import * as z from "zod";

export const createUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(100, "Name cannot exceed 100 characters."),
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  role: z.enum(["ADMIN", "STAFF"], {
    required_error: "Please select a user role.",
  }),
});

export type CreateUserFormValues = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(100, "Name cannot exceed 100 characters."),
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters.").optional().or(z.literal("")),
  role: z.enum(["ADMIN", "STAFF"], {
    required_error: "Please select a user role.",
  }),
});

export type UpdateUserFormValues = z.infer<typeof updateUserSchema>;
