import { z } from 'zod';
import { Subscription } from '@shared/types/stripe.types';

export const updateStripeUserAdminSchemaZod = z
    .object({
        type: z.nativeEnum(Subscription),
        addCredits: z.number().int().min(0),
    })
    .partial()
    .refine((data) => Object.keys(data).length > 0, { message: 'Au moins un champ à modifier est requis' });

export type UpdateStripeUserAdminDto = z.infer<typeof updateStripeUserAdminSchemaZod>;
