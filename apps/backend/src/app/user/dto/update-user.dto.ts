import { z } from 'zod';

export const updateUserSchemaZod = z.object({
    firstName: z.string().min(1, 'Le prénom est requis'),
    lastName: z.string().min(1, 'Le nom est requis'),
    email: z.string().email('Email invalide'),
}).partial();

export type UpdateUserDto = z.infer<typeof updateUserSchemaZod>;


export const updateUserPasswordSchemaZod = z.object({
    password: z.string(),
    newPassword: z.string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .regex(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
    .regex(/[^a-zA-Z0-9]/, 'Le mot de passe doit contenir au moins un caractère spécial'),
    confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
});

export type UpdateUserPasswordDto = z.infer<typeof updateUserPasswordSchemaZod>;


