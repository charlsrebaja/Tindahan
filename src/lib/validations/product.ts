import * as z from "zod";

export const productSchema = z.object({
  sku: z.string().min(2, "SKU must be at least 2 characters.").max(50),
  name: z.string().min(2, "Name must be at least 2 characters.").max(255),
  barcode: z.string().max(100).optional().nullable(),
  categoryId: z.string().min(1, "Category is required."),
  supplierId: z.string().optional().nullable(),
  costPrice: z.coerce.number().min(0, "Cost price must be positive."),
  sellingPrice: z.coerce.number().min(0, "Selling price must be positive."),
  reorderLevel: z.coerce.number().int().min(0),
  image: z.string().optional().nullable(),
});

export type ProductFormValues = z.infer<typeof productSchema>;
