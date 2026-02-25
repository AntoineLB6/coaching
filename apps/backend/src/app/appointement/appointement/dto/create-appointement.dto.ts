import { z } from 'zod';
import { mongoIdSchema } from '@backend-shared/dto/zod/mongo-id.schema';

export const CreateAppointementSchemaZod = z.object({
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    nbParticipants: z.number().min(1, 'Au moins un participant est requis'),
    type: mongoIdSchema,
    coach: mongoIdSchema,
    /** Si présent, crée un créneau chaque semaine (même jour, même heure) jusqu'à cette date incluse. */
    repeatUntil: z.coerce.date().optional(),
});

export type CreateAppointementDto = z.infer<typeof CreateAppointementSchemaZod>;
