import { Body, Controller, Get, Param, Patch, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SprRequest } from '@backend-shared/types/express.types';
import { Admin } from '../../../lib/decorators/admin.decorator';
import { UserService } from '../services/user.service';
import { UpdateUserAdminDto, updateUserAdminSchemaZod } from '../dto/update-user-admin.dto';
import { ZodValidationPipe } from '../../../lib/pipes/zod/zod-validation.pipe';
import { getId } from '@shared/lib/get-id';
import { SprMongoId } from '@shared/types/mongo';

@ApiTags('User Admin')
@ApiBearerAuth('access-token')
@Admin()
@Controller('admin/user')
export class UserAdminController {
    constructor(private readonly userService: UserService) {}

    @Get('logged')
    @ApiOperation({ summary: 'Utilisateur admin connecté' })
    @ApiOkResponse({ description: 'Profil admin' })
    getLoggedUser(@Req() req: SprRequest) {
        return req.user;
    }

    @Get()
    @ApiOperation({ summary: 'Liste des utilisateurs (admin)' })
    @ApiQuery({ name: 'search', required: false, description: 'Recherche par texte' })
    @ApiOkResponse({ description: 'Liste des utilisateurs' })
    getList(@Query('search') search?: string) {
        return this.userService.getAllForAdmin(search);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Modifier un utilisateur (admin, ex: rôle)' })
    @ApiParam({ name: 'id', description: 'ID MongoDB de l\'utilisateur' })
    @ApiBody({ description: 'Champs à modifier (ex: role)' })
    @ApiOkResponse({ description: 'Utilisateur mis à jour' })
    patch(@Param('id') id: SprMongoId, @Body(new ZodValidationPipe(updateUserAdminSchemaZod)) body: UpdateUserAdminDto) {
        return this.userService.updateForAdmin(getId(id), body);
    }
}
