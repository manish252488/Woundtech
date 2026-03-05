import { z } from 'zod';

export const createPatientSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z
    .preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.string().trim().email('Invalid email').nullable()
    )
    .optional()
    .nullable(),
});

export type CreatePatientBody = z.infer<typeof createPatientSchema>;
