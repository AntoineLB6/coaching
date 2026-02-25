import { Controller, Delete, ForbiddenException, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { getId } from '@shared/lib/get-id';
import { User } from '@shared/models/user/user.model';
import { LoggedUser } from '../../../../lib/decorators/logged-user.decorator';
import { AppointementParticipantService } from '../services/appointement-participant.service';

@ApiTags('Appointement Participant')
@ApiBearerAuth('access-token')
@Controller('appointement-participant')
export class AppointementParticipantController {
    constructor(private readonly appointementParticipantService: AppointementParticipantService) {}

    @Get()
    @ApiOperation({ summary: 'Mes participations (utilisateur connecté, hors annulées)' })
    @ApiOkResponse({ description: 'Liste des participations avec appointement et coach' })
    async getAll(@LoggedUser() user: User) {
        return this.appointementParticipantService.getAll(
            { user: getId(user), $or: [{ status: 'confirmed' }, { status: { $exists: false } }] },
            { populate: [{ path: 'appointement', populate: { path: 'coach' } }] },
        );
    }

    @Get('appointement/:id')
    @ApiOperation({ summary: 'Participations pour un créneau donné (utilisateur connecté)' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du créneau' })
    @ApiOkResponse({ description: 'Liste des participations' })
    async getByAppointement(@Param('id') appointementId: string, @LoggedUser() user: User) {
        return this.appointementParticipantService.getAll({ appointement: getId(appointementId), user: getId(user) });
    }

    @Post(':id')
    @ApiOperation({ summary: 'S’inscrire à un créneau' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du créneau' })
    @ApiOkResponse({ description: 'Participation créée' })
    async participate(@Param('id') appointementId: string, @LoggedUser() user: User) {
        return this.appointementParticipantService.create(getId(appointementId), getId(user));
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Annuler sa participation (mail à l’admin, libère la place)' })
    @ApiParam({ name: 'id', description: 'ID MongoDB de la participation' })
    @ApiOkResponse({ description: 'Participation annulée' })
    async delete(@Param('id') id: string, @LoggedUser() user: User) {
        const participant = await this.appointementParticipantService.getById(getId(id));
        if (!participant) throw new NotFoundException('Participation introuvable.');
        if (getId(participant.user) !== getId(user)) throw new ForbiddenException('Vous ne pouvez pas supprimer la participation d’un autre utilisateur.');

        return this.appointementParticipantService.cancelParticipation(getId(id));
    }
}
