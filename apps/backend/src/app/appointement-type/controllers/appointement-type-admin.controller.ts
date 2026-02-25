import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { Admin } from '../../../lib/decorators/admin.decorator';
import { ZodValidationPipe } from '../../../lib/pipes/zod/zod-validation.pipe';
import { CreateAppointementTypeDto, CreateAppointementTypeSchemaZod } from '../dto/create-appointement-type.dto';
import { UpdateAppointementTypeDto, UpdateAppointementTypeSchemaZod } from '../dto/update-appointement-type.dto';
import { AppointementTypeService } from '../services/appointement-type.service';

@ApiTags('AppointementType')
@ApiBearerAuth('access-token')
@Admin()
@Controller('admin/appointement-type')
export class AppointementTypeAdminController {
    constructor(private readonly appointementTypeService: AppointementTypeService) {}

    @Post()
    @ApiOperation({ summary: 'Créer un type d\'activité' })
    @ApiBody({ schema: { properties: { name: { type: 'string', example: 'Reformer Classic' } }, required: ['name'] } })
    @ApiOkResponse({ description: 'Type créé' })
    create(@Body(new ZodValidationPipe(CreateAppointementTypeSchemaZod)) createDto: CreateAppointementTypeDto) {
        return this.appointementTypeService.create(createDto);
    }

    @Get()
    @ApiOperation({ summary: 'Liste des types d\'activité' })
    @ApiOkResponse({ description: 'Liste des types' })
    getAll() {
        return this.appointementTypeService.getAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Détail d\'un type par ID' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du type' })
    @ApiOkResponse({ description: 'Type d\'activité' })
    getById(@Param('id') id: string) {
        return this.appointementTypeService.getById(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Modifier un type d\'activité' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du type' })
    @ApiBody({ schema: { properties: { name: { type: 'string' } } } })
    @ApiOkResponse({ description: 'Type mis à jour' })
    update(
        @Param('id') id: string,
        @Body(new ZodValidationPipe(UpdateAppointementTypeSchemaZod)) updateDto: UpdateAppointementTypeDto
    ) {
        return this.appointementTypeService.update(id, updateDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Supprimer un type d\'activité' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du type' })
    @ApiOkResponse({ description: 'Type supprimé' })
    remove(@Param('id') id: string) {
        return this.appointementTypeService.remove(id);
    }
}
