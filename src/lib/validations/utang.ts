import * as z from "zod";

export const utangSchema = z.object({
  customerName: z.string().min(2, "Customer name must be at least 2 characters.").max(100, "Name too long."),
  phone: z.string().optional().nullable(),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0."),
  paidAmount: z.coerce.number().min(0, "Paid amount cannot be negative.").default(0),
  notes: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
});

export type UtangFormValues = z.infer<typeof utangSchema>;
