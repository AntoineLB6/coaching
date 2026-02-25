import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import * as fs from 'fs';

@Catch()
export class CleanupFileOnErrorFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const request = ctx.getRequest();

        const file = request.file;

        if (file?.path) {
            fs.unlink(file.path, (err) => {
                if (err) console.error('Erreur de suppression du fichier:', err);
                else console.log('Fichier temporaire supprimé:', file.path);
            });
        }

        const response = ctx.getResponse();

        if (exception instanceof HttpException) {
            response.status(exception.getStatus()).json(exception.getResponse());
        } else {
            response.status(500).json({ message: 'Erreur interne du serveur' });
        }
    }
}
