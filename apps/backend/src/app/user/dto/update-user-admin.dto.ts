import { z } from 'zod';
import { Roles } from '@backend-shared/models/user/user.model';

export const updateUserAdminSchemaZod = z
    .object({
        role: z.nativeEnum(Roles),
    })
    .partial()
    .refine((data) => Object.keys(data).length > 0, { message: 'Au moins un champ à modifier est requis' });

export type UpdateUserAdminDto = z.infer<typeof updateUserAdminSchemaZod>;
