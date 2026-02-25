import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../lib/decorators/public.decorator';
import { AppointementTypeService } from '../services/appointement-type.service';

@ApiTags('AppointementType')
@Public()
@Controller('public/appointement-type')
export class AppointementTypePublicController {
    constructor(private readonly appointementTypeService: AppointementTypeService) {}

    @Get()
    @ApiOperation({ summary: 'Liste des types d\'activité (lecture publique)' })
    @ApiOkResponse({ description: 'Liste des types' })
    getAll() {
        return this.appointementTypeService.getAll();
    }
}
