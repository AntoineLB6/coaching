import { z } from 'zod';

export const UpdateCoachSchemaZod = z.object({
    firstName: z.string().min(1, 'Le prénom est requis'),
    lastName: z.string().min(1, 'Le nom est requis'),
}).partial();

export type UpdateCoachDto = z.infer<typeof UpdateCoachSchemaZod>;
