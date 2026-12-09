import { z } from "zod";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/jpg"];

export const createEntrySchema = z.object({
  displayName: z.string().max(15, "15 characters max.").optional(),
  title: z.string().max(20, "20 characters max.").optional(),
  content: z.string().min(1, "Write something first.").max(500, "500 characters max."),
  type: z.enum(["release", "unsent", "whisper"]),
  emotion: z.enum(["sad", "angry", "inlove", "other"]).optional(),
  variants: z.array(z.enum(["legacy", "dev", "beta", "respawned", "stardust", "halloween", "ho ho ho"])).optional(),
  avatar: z
    .any()
    .optional()
    .refine(
      files => !files || files.length === 1,
      "One image only."
    )
    .refine(
      files => !files || files[0]?.size <= MAX_FILE_SIZE,
      "2 MB max."
    )
    .refine(
      files => !files || ACCEPTED_IMAGE_TYPES.includes(files[0]?.type),
      "PNG or JPG."
    ),
});

export type CreateEntryInput = z.infer<typeof createEntrySchema>;
