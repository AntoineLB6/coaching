/* eslint-disable @typescript-eslint/no-explicit-any */
import { plainToInstance } from 'class-transformer';
import 'reflect-metadata';
import { getId } from '../lib/get-id';
import { SprMongoId } from '../types/mongo';

export function ResourceModel<T extends { new (...args: any[]): object }>(Base: T) {
    return class extends Base {
        _id?: SprMongoId;
        constructor(...args: any[]) {
            super(...args);
            const input = args[0] || {};
            (this as this & { _id?: SprMongoId })._id = getId(input);

            const inst = plainToInstance(Base, input);

            Object.assign(this, inst);
        }
    };
}
