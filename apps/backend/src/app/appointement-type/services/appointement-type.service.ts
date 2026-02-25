import { AppointementTypeDao } from '@backend-shared/models/appointement-type/appointement-type.dao';
import { Injectable } from '@nestjs/common';
import { SprMongoId } from '@shared/types/mongo';
import { CreateAppointementTypeDto } from '../dto/create-appointement-type.dto';
import { UpdateAppointementTypeDto } from '../dto/update-appointement-type.dto';

@Injectable()
export class AppointementTypeService {
    constructor(private readonly appointementTypeDao: AppointementTypeDao) {}

    create(createAppointementTypeDto: CreateAppointementTypeDto) {
        return this.appointementTypeDao.create(createAppointementTypeDto);
    }

    getAll() {
        return this.appointementTypeDao.getAll();
    }

    getById(id: SprMongoId) {
        return this.appointementTypeDao.getById(id);
    }

    update(id: SprMongoId, updateAppointementTypeDto: UpdateAppointementTypeDto) {
        return this.appointementTypeDao.update(id, updateAppointementTypeDto);
    }

    remove(id: SprMongoId) {
        return this.appointementTypeDao.delete(id);
    }
}
