import { Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CreateAppointementDtoSchema, UpdateAppointementDtoSchema } from '../../../swagger-dto';
import { Admin } from '../../../../lib/decorators/admin.decorator';
import { ZodValidationPipe } from '../../../../lib/pipes/zod/zod-validation.pipe';
import { CreateAppointementSchemaZod, CreateAppointementDto } from '../dto/create-appointement.dto';
import { updateAppointementSchemaZod, UpdateAppointementDto } from '../dto/update-appointement.dto';
import { AppointementService } from '../services/appointement.service';
import { getId } from '@shared/lib/get-id';

@ApiTags('Appointement Admin')
@ApiBearerAuth('access-token')
@Admin()
@Controller('admin/appointement')
export class AppointementAdminController {
    constructor(private readonly appointementService: AppointementService) {}

    @Get()
    @ApiOperation({ summary: 'Liste de tous les créneaux' })
    @ApiOkResponse({ description: 'Liste des appointements' })
    getAll() {
        return this.appointementService.getAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Détail d’un créneau par ID' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du créneau' })
    @ApiOkResponse({ description: 'Appointement' })
    getById(@Param('id') id: string) {
        if (!id) throw new NotFoundException();
        return this.appointementService.getById(getId(id));
    }

    @Post()
    @ApiOperation({ summary: 'Créer un créneau' })
    @ApiBody({ type: CreateAppointementDtoSchema })
    @ApiOkResponse({ description: 'Créneau créé' })
    create(
        @Body(new ZodValidationPipe(CreateAppointementSchemaZod))
        createAppointementDto: CreateAppointementDto,
    ) {
        return this.appointementService.create(createAppointementDto);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Modifier un créneau' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du créneau' })
    @ApiBody({ type: UpdateAppointementDtoSchema })
    @ApiOkResponse({ description: 'Créneau mis à jour' })
    update(
        @Param('id') id: string,
        @Body(new ZodValidationPipe(updateAppointementSchemaZod))
        updateAppointementDto: UpdateAppointementDto,
    ) {
        return this.appointementService.update(getId(id), updateAppointementDto);
    }

    @Patch(':id/cancel')
    @ApiOperation({ summary: 'Annuler un créneau (envoie un mail à tous les participants)' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du créneau' })
    @ApiOkResponse({ description: 'Créneau annulé' })
    cancel(@Param('id') id: string) {
        return this.appointementService.cancelByAdmin(getId(id));
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Supprimer un créneau' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du créneau' })
    @ApiOkResponse({ description: 'Créneau supprimé' })
    remove(@Param('id') id: string) {
        return this.appointementService.delete(getId(id));
    }
}
