import * as z from "zod";

export const supplierSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(100, "Name cannot exceed 100 characters."),
  contactName: z.string().max(100).optional().nullable(),
  email: z.string().email("Invalid email address.").optional().nullable().or(z.literal("")),
  phone: z.string().max(20).optional().nullable(),
  address: z.string().max(255).optional().nullable(),
});

export type SupplierFormValues = z.infer<typeof supplierSchema>;
