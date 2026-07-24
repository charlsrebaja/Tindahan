import * as z from "zod";
import { StockMovementType } from "@prisma/client";

export const stockMovementSchema = z.object({
  productId: z.string().min(1, "Product is required."),
  type: z.nativeEnum(StockMovementType, {
    required_error: "Movement type is required.",
  }),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1."),
  reason: z.string().max(255).optional().nullable(),
}).refine(data => {
  if ((data.type === 'OUT' || data.type === 'ADJUSTMENT') && (!data.reason || data.reason.trim() === '')) {
    return false;
  }
  return true;
}, {
  message: "Reason is required for OUT and ADJUSTMENT movements.",
  path: ["reason"]
});

export type StockMovementFormValues = z.infer<typeof stockMovementSchema>;
