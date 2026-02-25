import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CreateCoachDtoSchema, UpdateCoachDtoSchema } from '../../swagger-dto';
import { Admin } from '../../../lib/decorators/admin.decorator';
import { ZodValidationPipe } from '../../../lib/pipes/zod/zod-validation.pipe';
import { CreateCoachDto, CreateCoachSchemaZod } from '../dto/create-coach.dto';
import { UpdateCoachDto, UpdateCoachSchemaZod } from '../dto/update-coach.dto';
import { CoachService } from '../services/coach.service';

@ApiTags('Coach')
@ApiBearerAuth('access-token')
@Admin()
@Controller('admin/coach')
export class CoachAdminController {
    constructor(private readonly coachService: CoachService) {}

    @Post()
    @ApiOperation({ summary: 'Créer un coach' })
    @ApiBody({ type: CreateCoachDtoSchema })
    @ApiOkResponse({ description: 'Coach créé' })
    create(@Body(new ZodValidationPipe(CreateCoachSchemaZod)) createCoachDto: CreateCoachDto) {
        return this.coachService.create(createCoachDto);
    }

    @Get()
    @ApiOperation({ summary: 'Liste des coachs' })
    @ApiOkResponse({ description: 'Liste des coachs' })
    getAll() {
        return this.coachService.getAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Détail d’un coach par ID' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du coach' })
    @ApiOkResponse({ description: 'Coach' })
    getById(@Param('id') id: string) {
        return this.coachService.getById(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Modifier un coach' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du coach' })
    @ApiBody({ type: UpdateCoachDtoSchema })
    @ApiOkResponse({ description: 'Coach mis à jour' })
    update(
        @Param('id') id: string,
        @Body(new ZodValidationPipe(UpdateCoachSchemaZod)) updateCoachDto: UpdateCoachDto
    ) {
        return this.coachService.update(id, updateCoachDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Supprimer un coach' })
    @ApiParam({ name: 'id', description: 'ID MongoDB du coach' })
    @ApiOkResponse({ description: 'Coach supprimé' })
    remove(@Param('id') id: string) {
        return this.coachService.remove(id);
    }
}
