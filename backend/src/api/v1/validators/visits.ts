import { z } from 'zod';

export const createVisitSchema = z.object({
  visitDate: z.coerce.date().refine((d) => !Number.isNaN(d.getTime()), 'Invalid visit date'),
  notes: z
    .string()
    .optional()
    .nullable()
    .transform((v) =>
      v == null || (typeof v === 'string' && v.trim() === '')
        ? null
        : typeof v === 'string'
          ? v.trim()
          : v
    ),
  patientId: z.string().uuid(),
  address: z
    .string()
    .optional()
    .nullable()
    .transform((v) =>
      v == null || (typeof v === 'string' && v.trim() === '')
        ? null
        : typeof v === 'string'
          ? v.trim()
          : v
    ),
});

export const completeVisitSchema = z.object({
  completionNotes: z
    .string()
    .optional()
    .nullable()
    .transform((v) =>
      v == null || (typeof v === 'string' && v.trim() === '')
        ? null
        : typeof v === 'string'
          ? v.trim()
          : v
    ),
});

export const getVisitsQuerySchema = z.object({
  clinicianId: z.string().uuid().optional(),
  patientId: z.string().uuid().optional(),
});

export type CreateVisitBody = z.infer<typeof createVisitSchema>;
export type CompleteVisitBody = z.infer<typeof completeVisitSchema>;
export type GetVisitsQuery = z.infer<typeof getVisitsQuerySchema>;
