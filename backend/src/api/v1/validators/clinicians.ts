import { z } from 'zod';

export const createClinicianSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.string().trim().toLowerCase().email('Invalid email'),
});

export type CreateClinicianBody = z.infer<typeof createClinicianSchema>;
