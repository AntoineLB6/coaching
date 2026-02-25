import { z } from 'zod';

export const CreateAppointementTypeSchemaZod = z.object({
    name: z.string().min(1, 'Le nom est requis'),
});

export type CreateAppointementTypeDto = z.infer<typeof CreateAppointementTypeSchemaZod>;
