import { CoachDao } from '@backend-shared/models/coach/coach.dao';
import { Injectable } from '@nestjs/common';
import { SprMongoId } from '@shared/types/mongo';
import { CreateCoachDto } from '../dto/create-coach.dto';
import { UpdateCoachDto } from '../dto/update-coach.dto';

@Injectable()
export class CoachService {
    constructor(private readonly coachDao: CoachDao) {}

    create(createCoachDto: CreateCoachDto) {
        return this.coachDao.create(createCoachDto);
    }

    getAll() {
        return this.coachDao.getAll();
    }

    getById(id: SprMongoId) {
        return this.coachDao.getById(id);
    }

    update(id: SprMongoId, updateCoachDto: UpdateCoachDto) {
        return this.coachDao.update(id, updateCoachDto);
    }

    remove(id: SprMongoId) {
        return this.coachDao.delete(id);
    }
}
