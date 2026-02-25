import { ConflictException, Injectable } from '@nestjs/common';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserDao } from '@backend-shared/models/user/user.dao';
import { Roles } from '@backend-shared/models/user/user.model';
import * as bcrypt from 'bcrypt';
import { SprMongoId } from '@shared/types/mongo';
import { FileService } from '../../file/services/file.service';
import { StripeUserService } from '../../stripe/services/stripe-user.service';
import { getId } from '@shared/lib/get-id';
import { SafeUser } from '@backend-shared/types/user.types';
import { User } from '@shared/models/user/user.model';
import { Subscription } from '@shared/types/stripe.types';

export interface AdminUserStripeInfo {
    type: Subscription;
    remainingCredits: number;
}

export interface AdminUserListItem extends SafeUser {
    stripeUser?: AdminUserStripeInfo | null;
}

@Injectable()
export class UserService {
    constructor(
        private readonly userDao: UserDao,
        private readonly stripeUserService: StripeUserService,
        private readonly fileService: FileService,
    ) {}

    async register(createUserDto: CreateUserDto): Promise<User> {
        const { email, password } = createUserDto;

        const existingUser = await this.userDao.getOne({ email });
        if (existingUser) {
            throw new ConflictException('Email already in use');
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await this.userDao.create({
            ...createUserDto,
            password: hashedPassword,
            role: Roles.User,
        });

        await this.stripeUserService.createStripeUser(email, getId(user));

        return user;
    }

    async getSafeUser(userId: SprMongoId) {
        const user = await this.userDao.getById(userId);
        if (user) {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { password, ...safeUser } = user;
            return safeUser as SafeUser;
        }
        return null;
    }

    /** Utilisateur sans mot de passe, avec picture peuplée (pour profil / getLoggedUser). */
    async getSafeUserWithPicture(userId: SprMongoId) {
        const user = await this.userDao.getById(userId, {
            populate: { path: 'picture' },
            select: '-password',
        });
        if (user) {
            const { password: _p, ...safe } = user as User & { password?: string };
            return safe as SafeUser;
        }
        return null;
    }

    getAll(filter?: any) {
        return this.userDao.getAll(filter);
    }

    async getAllForAdmin(search?: string): Promise<AdminUserListItem[]> {
        const filter: Record<string, unknown> = {};
        if (search?.trim()) {
            const term = search.trim();
            filter.$or = [
                { firstName: new RegExp(term, 'i') },
                { lastName: new RegExp(term, 'i') },
            ];
        }
        const users = await this.userDao.getAll(filter as any, {
            select: '-password',
            populate: { path: 'picture' },
        });
        const userIds = users.map(u => getId(u));
        const stripeUsers = await this.stripeUserService.getByUserIds(userIds);
        const stripeByUserId = new Map<string, AdminUserStripeInfo>();
        for (const su of stripeUsers) {
            const uid = getId((su as any).user);
            if (uid) stripeByUserId.set(String(uid), { type: su.type, remainingCredits: su.remainingCredits });
        }
        return users.map(u => {
            const { password: _p, ...safe } = u as User & { password?: string };
            const stripeUser = stripeByUserId.get(String(getId(u))) ?? null;
            return { ...safe, stripeUser } as AdminUserListItem;
        });
    }
    
    getById(id: SprMongoId) {
        return this.userDao.getById(id);
    }

    getByEmail(email: string) {
        return this.userDao.getOne({ email });
    }

    getOne(filter?: any) {
        return this.userDao.getOne(filter);
    }
    
    update(id: SprMongoId, updateUserDto: UpdateUserDto) {
        return this.userDao.update(id, updateUserDto);
    }

    async updateForAdmin(id: SprMongoId, dto: { role?: Roles }) {
        if (Object.keys(dto).length === 0) return this.userDao.getById(id);
        return this.userDao.update(id, dto);
    }

    async updatePassword(id: SprMongoId, password: string) {
        const hashed = await bcrypt.hash(password, 10);
        return this.userDao.update(id, { password: hashed });
    }

    async updatePicture(userId: SprMongoId, file: Express.Multer.File): Promise<User | null> {
        const createdFile = await this.fileService.createByFile(file);
        const fileId = getId(createdFile);
        if (!fileId) return null;
        const updated = await this.userDao.update(userId, { picture: fileId as any });
        return updated ?? null;
    }

    remove(id: SprMongoId) {
        return this.userDao.delete(id);
    }

    async validateUser(email: string, password: string): Promise<SafeUser | null> {
        const user = await this.getOne({ email });
        if (user) {
            const isValidPassword = await bcrypt.compare(password, user.password);
            if (isValidPassword) {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { password, ...safeUser } = user;
                return safeUser as SafeUser;
            }
        }
        return null;
    }
}
