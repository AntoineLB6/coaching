import { z } from 'zod';

export const UpdateAppointementTypeSchemaZod = z.object({
    name: z.string().min(1, 'Le nom est requis'),
}).partial();

export type UpdateAppointementTypeDto = z.infer<typeof UpdateAppointementTypeSchemaZod>;
