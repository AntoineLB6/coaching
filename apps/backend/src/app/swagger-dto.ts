import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/** DTOs utilisés uniquement pour la documentation Swagger (schémas OpenAPI). */

export class CreateUserDtoSchema {
    @ApiProperty({ example: 'Jean', description: 'Prénom' })
    firstName!: string;
    @ApiProperty({ example: 'Dupont', description: 'Nom' })
    lastName!: string;
    @ApiProperty({ example: 'jean.dupont@example.com', description: 'Email' })
    email!: string;
    @ApiProperty({ minLength: 8, description: 'Mot de passe (min. 8 caractères, 1 majuscule, 1 caractère spécial)' })
    password!: string;
}

export class UpdateUserDtoSchema {
    @ApiPropertyOptional({ example: 'Jean' })
    firstName?: string;
    @ApiPropertyOptional({ example: 'Dupont' })
    lastName?: string;
    @ApiPropertyOptional({ example: 'jean.dupont@example.com' })
    email?: string;
}

export class UpdateUserPasswordDtoSchema {
    @ApiProperty({ description: 'Mot de passe actuel' })
    password!: string;
    @ApiProperty({ minLength: 8, description: 'Nouveau mot de passe' })
    newPassword!: string;
    @ApiProperty({ description: 'Confirmation du nouveau mot de passe' })
    confirmPassword!: string;
}

export class CreateAppointementDtoSchema {
    @ApiProperty({ example: '2025-02-10T10:00:00.000Z', description: 'Date et heure de début (ISO 8601)' })
    startDate!: string | Date;
    @ApiProperty({ example: '2025-02-10T11:00:00.000Z', description: 'Date et heure de fin (ISO 8601)' })
    endDate!: string | Date;
    @ApiProperty({ minimum: 1, example: 8, description: 'Nombre de participants' })
    nbParticipants!: number;
    @ApiProperty({ description: 'ID MongoDB du type d\'activité', example: '507f1f77bcf86cd799439011' })
    type!: string;
    @ApiProperty({ description: 'ID MongoDB du coach', example: '507f1f77bcf86cd799439011' })
    coach!: string;
    @ApiPropertyOptional({ description: 'Répéter chaque semaine (même jour, même heure) jusqu\'à cette date incluse' })
    repeatUntil?: string | Date;
}

export class UpdateAppointementDtoSchema {
    @ApiPropertyOptional()
    startDate?: string | Date;
    @ApiPropertyOptional()
    endDate?: string | Date;
    @ApiPropertyOptional({ minimum: 1 })
    nbParticipants?: number;
    @ApiPropertyOptional({ description: 'ID MongoDB du type d\'activité' })
    type?: string;
    @ApiPropertyOptional()
    coach?: string;
}

export class CreateCoachDtoSchema {
    @ApiProperty({ example: 'Marie', description: 'Prénom du coach' })
    firstName!: string;
    @ApiProperty({ example: 'Martin', description: 'Nom du coach' })
    lastName!: string;
}

export class UpdateCoachDtoSchema {
    @ApiPropertyOptional()
    firstName?: string;
    @ApiPropertyOptional()
    lastName?: string;
}

export class CreateAppointementParticipationDtoSchema {
    @ApiProperty({ description: 'ID MongoDB de l’utilisateur', example: '507f1f77bcf86cd799439011' })
    user!: string;
}

export class ForgotPasswordBodySchema {
    @ApiProperty({ example: 'user@example.com', description: 'Email du compte' })
    email!: string;
}

export class ResetPasswordBodySchema {
    @ApiProperty({ description: 'Token reçu par email' })
    token!: string;
    @ApiProperty({ minLength: 8, description: 'Nouveau mot de passe' })
    password!: string;
}

export class StripeCheckoutBodySchema {
    @ApiProperty({ description: 'ID MongoDB du produit Stripe', example: '507f1f77bcf86cd799439011' })
    stripeProduct!: string;
}

export class BillingPortalBodySchema {
    @ApiPropertyOptional({ description: 'URL de retour après le portail Stripe' })
    return_url?: string;
}

export class UpdateStripeProductBodySchema {
    @ApiPropertyOptional({ description: 'Nom du produit' })
    productName?: string;
}

export class LoginBodySchema {
    @ApiProperty({ example: 'user@example.com' })
    email!: string;
    @ApiProperty()
    password!: string;
}
