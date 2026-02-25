import { ResourceModel } from "../resource-model";
import { File } from "../file/file.model";
import { SprMongoId } from "../../types/mongo";

export enum Roles {
    User = 'user',
    Admin = 'admin',
    Superadmin = 'superadmin',
}

@ResourceModel
export class User {
    firstName!: string;
    lastName!: string;
    email!: string;
    password!: string;
    role!: Roles;
    /** Image de profil (référence File ou objet File peuplé) */
    picture?: File | SprMongoId;
}