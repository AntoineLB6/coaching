import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../../lib/decorators/public.decorator';
import { getId } from '@shared/lib/get-id';
import { AppointementParticipantService } from '../services/appointement-participant.service';

@ApiTags('Appointement Participant Public')
@Public()
@Controller('public/appointement-participant')
export class AppointementParticipantPublicController {
    constructor(private readonly appointementParticipantService: AppointementParticipantService) {}

    @Get('appointement/:id')
    @ApiOperation({ summary: 'Participations confirmées pour un créneau (lecture publique, pour compter les places)' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du créneau' })
    @ApiOkResponse({ description: 'Liste des participations confirmées' })
    async getByAppointement(@Param('id') appointementId: string) {
        return this.appointementParticipantService.getAll({
            appointement: getId(appointementId),
            $or: [{ status: 'confirmed' }, { status: { $exists: false } }],
        });
    }
}
