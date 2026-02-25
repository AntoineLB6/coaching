import { Test, TestingModule } from '@nestjs/testing';
import { UserPublicController } from './user-public.controller';

describe('UserPublicController', () => {
    let controller: UserPublicController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [UserPublicController],
        }).compile();

        controller = module.get<UserPublicController>(UserPublicController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
