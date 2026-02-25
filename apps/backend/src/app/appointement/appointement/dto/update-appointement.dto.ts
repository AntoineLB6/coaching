import { z } from 'zod';
import { CreateAppointementSchemaZod } from './create-appointement.dto';

export const updateAppointementSchemaZod = CreateAppointementSchemaZod.partial();
export type UpdateAppointementDto = z.infer<typeof updateAppointementSchemaZod>;
