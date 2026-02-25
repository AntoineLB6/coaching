import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Subscription } from '@shared/types/stripe.types';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'stripeusers' })
export class StripeUser {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    user!: Types.ObjectId;

    @Prop({ required: true })
    customerId!: string;

    @Prop({ required: true, default: false })
    isActive!: boolean;

    @Prop({
        enum: Object.values(Subscription),
        default: Subscription.BASIC,
        type: String,
    })
    type!: Subscription;

    @Prop({ type: Types.ObjectId, ref: 'StripeProduct' })
    product!: Types.ObjectId;

    @Prop({ default: 0 })
    remainingCredits!: number;

    @Prop({ default: 0 })
    creditsUsed!: number;
}

export type StripeUserDocument = HydratedDocument<StripeUser>;

export const StripeUserSchema = SchemaFactory.createForClass(StripeUser);

