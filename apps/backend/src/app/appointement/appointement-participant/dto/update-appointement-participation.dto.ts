import { z } from 'zod';
import { CreateAppointementParticipationSchemaZod } from './create-appointement-participation.dto';

export const updateAppointementParticipationSchemaZod = CreateAppointementParticipationSchemaZod.partial();
export type UpdateAppointementParticipationDto = z.infer<typeof updateAppointementParticipationSchemaZod>;
