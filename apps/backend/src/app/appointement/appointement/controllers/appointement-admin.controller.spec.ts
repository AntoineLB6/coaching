import { Test, TestingModule } from '@nestjs/testing';
import { AppointementAdminController } from './appointement-admin.controller';

describe('AppointementAdminController', () => {
    let controller: AppointementAdminController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AppointementAdminController],
        }).compile();

        controller = module.get<AppointementAdminController>(AppointementAdminController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
