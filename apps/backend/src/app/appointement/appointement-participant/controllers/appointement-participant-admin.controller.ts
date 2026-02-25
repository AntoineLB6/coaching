import { Body, Controller, Delete, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CreateAppointementParticipationDtoSchema } from '../../../swagger-dto';
import { getId } from '@shared/lib/get-id';
import { AppointementParticipantService } from '../services/appointement-participant.service';
import { CreateAppointementParticipationDto, CreateAppointementParticipationSchemaZod } from '../dto/create-appointement-participation.dto';
import { ZodValidationPipe } from '../../../../lib/pipes/zod/zod-validation.pipe';

@ApiTags('Appointement Participant Admin')
@ApiBearerAuth('access-token')
@Controller('admin/appointement-participant')
export class AppointementParticipantAdminController {
    constructor(private readonly appointementParticipantService: AppointementParticipantService) {}

    @Get()
    @ApiOperation({ summary: 'Liste de toutes les participations' })
    @ApiOkResponse({ description: 'Liste des participations' })
    async getAll() {
        return this.appointementParticipantService.getAll();
    }

    @Get('appointement/:appointementId')
    @ApiOperation({ summary: 'Participations pour un créneau (avec utilisateur peuplé)' })
    @ApiParam({ name: 'appointementId', description: 'ID MongoDB du créneau' })
    @ApiOkResponse({ description: 'Liste des participations' })
    async getByAppointement(@Param('appointementId') appointementId: string) {
        return this.appointementParticipantService.getAll(
            { appointement: getId(appointementId) },
            { populate: [{ path: 'user', select: 'firstName lastName email' }] },
        );
    }

    @Post('appointement/:appointementId')
    @ApiOperation({ summary: 'Ajouter une participation (admin: user + créneau)' })
    @ApiParam({ name: 'appointementId', description: 'ID MongoDB du créneau' })
    @ApiBody({ type: CreateAppointementParticipationDtoSchema })
    @ApiOkResponse({ description: 'Participation créée' })
    async participate(@Param('appointementId') appointementId: string, @Body(new ZodValidationPipe(CreateAppointementParticipationSchemaZod)) createAppointementDto: CreateAppointementParticipationDto) {
        return this.appointementParticipantService.create(getId(appointementId), getId(createAppointementDto.user));
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Supprimer une participation' })
    @ApiParam({ name: 'id', description: 'ID MongoDB de la participation' })
    @ApiOkResponse({ description: 'Participation supprimée' })
    async delete(@Param('id') id: string) {
        const participant = await this.appointementParticipantService.getById(getId(id));
        if (!participant) throw new NotFoundException('Participation introuvable.');

        return this.appointementParticipantService.delete(getId(id));
    }
}
