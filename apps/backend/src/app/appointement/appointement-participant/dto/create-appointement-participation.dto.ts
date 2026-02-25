import { mongoIdSchema } from '@backend-shared/dto/zod/mongo-id.schema';
import { z } from 'zod';



export const CreateAppointementParticipationSchemaZod = z.object({
    user: mongoIdSchema,
});

export type CreateAppointementParticipationDto = z.infer<typeof CreateAppointementParticipationSchemaZod>;
