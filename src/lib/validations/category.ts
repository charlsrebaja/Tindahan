import * as z from "zod";

export const categorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(50, "Name cannot exceed 50 characters."),
  description: z.string().max(255, "Description cannot exceed 255 characters.").optional().nullable(),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
