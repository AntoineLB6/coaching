// src/common/utils/multer.utils.ts
import { ConfigService } from '@nestjs/config';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { diskStorage } from 'multer';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

export function createMulterOptions(configService: ConfigService, fileType: 'audio' | 'image' | 'pdf'): MulterOptions {
    const destination = configService.get<string>('uploadDestination');

    return {
        storage: diskStorage({
            destination: destination,
            filename: (req, file, cb) => {
                const ext = path.extname(file.originalname);
                const filename = `${uuidv4()}${ext}`;
                cb(null, filename);
            },
        }),

        fileFilter: (req, file, cb) => {
            const mimetype = file.mimetype;

            const audioMimeTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3'];
            const imageMimeTypes = ['image/jpeg', 'image/png', 'image/gif'];
            const pdfMimeTypes = ['application/pdf'];

            let allowedTypes: string[] = [];

            if (fileType === 'audio') allowedTypes = audioMimeTypes;
            if (fileType === 'image') allowedTypes = imageMimeTypes;
            if (fileType === 'pdf') allowedTypes = pdfMimeTypes;

            if (allowedTypes.includes(mimetype)) {
                cb(null, true);
            } else {
                cb(new Error(`Mimetype "${mimetype}" not allowed`), false);
            }
        },
    };
}
