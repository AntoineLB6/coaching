import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppointementService } from '../services/appointement.service';

@ApiTags('Appointement')
@ApiBearerAuth('access-token')
@Controller('appointement')
export class AppointementController {
    constructor(private readonly appointementService: AppointementService) {}

    @Get()
    @ApiOperation({ summary: 'Liste des créneaux (utilisateur connecté)' })
    @ApiOkResponse({ description: 'Liste des appointements' })
    getAll() {
        return this.appointementService.getAll();
    }
}
