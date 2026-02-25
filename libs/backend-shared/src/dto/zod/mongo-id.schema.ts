import { getId } from '@shared/lib/get-id';
import { z } from 'zod';

export const mongoIdSchema = z.string().transform((val, ctx) => {
    const id = getId(val);
    if (!id) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Invalid SprMongoId',
        });
        return z.NEVER;
    }
    return getId(id);
});
