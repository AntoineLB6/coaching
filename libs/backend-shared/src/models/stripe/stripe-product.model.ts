import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { StripeProductType, Subscription } from '@shared/types/stripe.types';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'stripeproducts' })
export class StripeProduct {
    @Prop({ required: true })
    productId!: string;

    @Prop({ required: true })
    productName!: string;

    @Prop({ required: true })
    priceId!: string;

    @Prop({ required: true })
    amount!: number;

    @Prop({ required: true })
    currency!: string;

    @Prop()
    interval!: string;

    @Prop({
        required: true,
        enum: Object.values(StripeProductType),
        type: String,
    })
    type!: StripeProductType;

    @Prop({
        enum: Object.values(Subscription),
        type: String,
    })
    subscriptionType!: Subscription;

    @Prop()
    credits!: number;

    @Prop({ type: Types.ObjectId, ref: 'File' })
    picture?: Types.ObjectId;
}

export type StripeProductDocument = HydratedDocument<StripeProduct>;

export const StripeProductSchema = SchemaFactory.createForClass(StripeProduct);

