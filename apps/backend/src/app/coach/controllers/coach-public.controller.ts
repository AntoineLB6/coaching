import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../lib/decorators/public.decorator';
import { CoachService } from '../services/coach.service';

@ApiTags('Coach')
@Public()
@Controller('public/coach')
export class CoachPublicController {
    constructor(private readonly coachService: CoachService) {}

    @Get()
    @ApiOperation({ summary: 'Liste des coachs (lecture publique)' })
    @ApiOkResponse({ description: 'Liste des coachs' })
    getAll() {
        return this.coachService.getAll();
    }
}
