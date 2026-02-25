import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../../lib/decorators/public.decorator';
import { AppointementService } from '../services/appointement.service';

@ApiTags('Appointement Public')
@Public()
@Controller('public/appointement')
export class AppointementPublicController {
    constructor(private readonly appointementService: AppointementService) {}

    @Get()
    @ApiOperation({ summary: 'Liste des créneaux (optionnel: filtrer par date)' })
    @ApiQuery({ name: 'date', required: false, description: 'Date ISO pour filtrer (début de journée → fin de journée)' })
    @ApiOkResponse({ description: 'Liste des appointements' })
    async getAll(@Query('date') date?: string) {
        const filter: Record<string, unknown> = {
            $or: [{ status: 'active' }, { status: { $exists: false } }],
        };
        if (date) {
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);
            filter.startDate = { $gte: startOfDay, $lte: endOfDay };
        }
        return this.appointementService.getAll(filter);
    }
}
