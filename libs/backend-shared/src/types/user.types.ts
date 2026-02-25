import { User } from '@shared/models/user/user.model';

export type SafeUser = Omit<User, 'password'>;
