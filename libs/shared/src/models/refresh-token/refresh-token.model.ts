import { Type } from "class-transformer";
import { ResourceModel } from "../resource-model";
import { User } from "../user/user.model";

@ResourceModel
export class RefreshToken {
    @Type(() => User)
    user!: User;
    
    hashedToken!: string;

    @Type(() => Date)
    expiresAt!: Date;
    isRevoked!: boolean;
    ip!: string;
    userAgent!: string;
}