// src/file/file.service.ts
import { Injectable } from '@nestjs/common';
import { FileDao } from '@backend-shared/models/file/file.dao';

@Injectable()
export class FileService {
    constructor(private readonly appointementDao: FileDao) {}

    async createByFile(file: Express.Multer.File) {
        const created = await this.appointementDao.create({
            originalName: file.originalname,
            filename: file.filename,
            path: file.path,
            mimetype: file.mimetype,
            size: file.size,
        });
        return created;
    }
}
