import { Test, TestingModule } from '@nestjs/testing';
import { AppointementPublicController } from './appointement-public.controller';

describe('AppointementPublicController', () => {
    let controller: AppointementPublicController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AppointementPublicController],
        }).compile();

        controller = module.get<AppointementPublicController>(AppointementPublicController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
