import { z } from "zod";

// Custom validator for cover image - accepts URL or base64 data URI
const coverImageSchema = z
  .string()
  .refine(
    (val) => {
      if (!val) return true;
      // Accept URLs
      if (val.startsWith("http://") || val.startsWith("https://")) return true;
      // Accept base64 data URIs
      if (val.startsWith("data:image/")) return true;
      return false;
    },
    { message: "Must be a valid URL or base64 image" }
  )
  .optional()
  .nullable();

export const createResourceSchema = z.object({
  title: z.string().min(1, "Title is required").max(500, "Title too long"),
  isbn: z.string().optional(),
  description: z.string().max(5000, "Description too long").optional(),
  publicationDate: z.string().datetime().optional().nullable(),
  coverImage: coverImageSchema,
  authorIds: z.array(z.string()).optional(),
  genreIds: z.array(z.string()).optional(),
  subjectIds: z.array(z.string()).optional(),
});

export const updateResourceSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(500, "Title too long")
    .optional(),
  isbn: z.string().optional(),
  description: z.string().max(5000, "Description too long").optional(),
  publicationDate: z.string().datetime().optional().nullable(),
  coverImage: coverImageSchema,
  authorIds: z.array(z.string()).optional(),
  genreIds: z.array(z.string()).optional(),
  subjectIds: z.array(z.string()).optional(),
});

export const createAuthorSchema = z.object({
  name: z.string().min(1, "Name is required").max(200, "Name too long"),
  bio: z.string().max(2000, "Bio too long").optional(),
  image: z.string().url("Invalid URL").optional(),
});

export const updateAuthorSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(200, "Name too long")
    .optional(),
  bio: z.string().max(2000, "Bio too long").optional(),
  image: z.string().url("Invalid URL").optional(),
});

export const createGenreSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
  image: z.string().url("Invalid URL").optional(),
});

export const updateGenreSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name too long")
    .optional(),
  image: z.string().url("Invalid URL").optional(),
});

export const createSubjectSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
});

export const updateSubjectSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name too long")
    .optional(),
});

export const createItemSchema = z.object({
  barcode: z.string().min(1, "Barcode is required").max(50, "Barcode too long"),
  rfid: z.string().max(50, "RFID too long").optional(),
  resourceId: z.string().min(1, "Resource ID is required"),
  rackId: z.string().optional(),
  price: z.number().positive("Price must be positive").optional(),
});

export const updateItemSchema = z.object({
  barcode: z
    .string()
    .min(1, "Barcode is required")
    .max(50, "Barcode too long")
    .optional(),
  rfid: z.string().max(50, "RFID too long").optional(),
  status: z
    .enum([
      "available",
      "borrowed",
      "reserved",
      "lost",
      "maintenance",
      "damaged",
    ])
    .optional(),
  rackId: z.string().optional().nullable(),
  price: z.number().positive("Price must be positive").optional(),
});

export const createRackSchema = z.object({
  identifier: z
    .string()
    .min(1, "Identifier is required")
    .max(50, "Identifier too long"),
  description: z.string().max(500, "Description too long").optional(),
});

export const updateRackSchema = z.object({
  identifier: z
    .string()
    .min(1, "Identifier is required")
    .max(50, "Identifier too long")
    .optional(),
  description: z.string().max(500, "Description too long").optional(),
});

export const createTransactionSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  itemId: z.string().min(1, "Item ID is required"),
  dueDate: z.string().datetime("Invalid due date"),
});

export const returnItemSchema = z.object({
  transactionId: z.string().min(1, "Transaction ID is required"),
  returnDate: z.string().datetime("Invalid return date").optional(),
});

export const createReservationSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  resourceId: z.string().min(1, "Resource ID is required"),
  expiryDate: z.string().datetime("Invalid expiry date"),
});

export const updateReservationSchema = z.object({
  status: z.enum(["pending", "fulfilled", "cancelled", "expired"]),
});

export const createFineSchema = z.object({
  transactionId: z.string().min(1, "Transaction ID is required"),
  userId: z.string().min(1, "User ID is required"),
  amount: z.number().positive("Amount must be positive"),
  reason: z.string().min(1, "Reason is required").max(500, "Reason too long"),
});

export const updateFineSchema = z.object({
  paid: z.boolean(),
});

export const paginationSchema = z.object({
  limit: z.number().int().positive().max(100).optional().default(10),
  offset: z.number().int().nonnegative().optional().default(0),
});

export type CreateResourceInput = z.infer<typeof createResourceSchema>;
export type UpdateResourceInput = z.infer<typeof updateResourceSchema>;
export type CreateAuthorInput = z.infer<typeof createAuthorSchema>;
export type UpdateAuthorInput = z.infer<typeof updateAuthorSchema>;
export type CreateGenreInput = z.infer<typeof createGenreSchema>;
export type UpdateGenreInput = z.infer<typeof updateGenreSchema>;
export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;
export type CreateItemInput = z.infer<typeof createItemSchema>;
export type UpdateItemInput = z.infer<typeof updateItemSchema>;
export type CreateRackInput = z.infer<typeof createRackSchema>;
export type UpdateRackInput = z.infer<typeof updateRackSchema>;
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type ReturnItemInput = z.infer<typeof returnItemSchema>;
export type CreateReservationInput = z.infer<typeof createReservationSchema>;
export type UpdateReservationInput = z.infer<typeof updateReservationSchema>;
export type CreateFineInput = z.infer<typeof createFineSchema>;
export type UpdateFineInput = z.infer<typeof updateFineSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
