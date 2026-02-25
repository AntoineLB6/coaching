import { SprRequest } from '@backend-shared/types/express.types';
import { Body, Controller, Get, Patch, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DynamicFileInterceptor } from '../../file/interceptors/dynamic-file.interceptor';
import { User } from '@shared/models/user/user.model';
import { UpdateUserDtoSchema, UpdateUserPasswordDtoSchema } from '../../swagger-dto';
import { LoggedUser } from '../../../lib/decorators/logged-user.decorator';
import { ZodValidationPipe } from '../../../lib/pipes/zod/zod-validation.pipe';
import { UpdateUserDto, UpdateUserPasswordDto, updateUserPasswordSchemaZod, updateUserSchemaZod } from '../dto/update-user.dto';
import { UserService } from '../services/user.service';
import { getId } from '@shared/lib/get-id';
import { StripeUserService } from '../../stripe/services/stripe-user.service';

@ApiTags('User')
@ApiBearerAuth('access-token')
@Controller('user')
export class UserController {
    constructor(private readonly userService: UserService, private readonly stripeUserService: StripeUserService) {}

    @Get('logged')
    @ApiOperation({ summary: 'Utilisateur connecté (profil + stripeUser)' })
    @ApiOkResponse({ description: 'Profil de l’utilisateur connecté' })
    async getLoggedUser(@Req() req: SprRequest) {
        const userId = getId(req.user);
        const userWithPicture = await this.userService.getSafeUserWithPicture(userId);
        const stripeUser = await this.stripeUserService.getByUserId(userId, { queryProfile: 'minimal' });
        const base = userWithPicture ?? req.user;
        return { ...base, stripeUser };
    }

    @Patch()
    @ApiOperation({ summary: 'Mettre à jour le profil' })
    @ApiBody({ type: UpdateUserDtoSchema })
    @ApiOkResponse({ description: 'Utilisateur mis à jour' })
    updateUser(@Body(new ZodValidationPipe(updateUserSchemaZod)) updateUserDto: UpdateUserDto, @LoggedUser() user: User) {
        return this.userService.update(getId(user), updateUserDto);
    }

    @Patch('picture')
    @ApiOperation({ summary: 'Changer l’image de profil' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({ schema: { type: 'object', properties: { picture: { type: 'string', format: 'binary' } } } })
    @ApiOkResponse({ description: 'Utilisateur mis à jour avec la nouvelle image' })
    @UseInterceptors(DynamicFileInterceptor('picture', 'image'))
    async updatePicture(@UploadedFile() file: Express.Multer.File, @LoggedUser() user: User) {
        await this.userService.updatePicture(getId(user), file);
        const userWithPicture = await this.userService.getSafeUserWithPicture(getId(user));
        const stripeUser = await this.stripeUserService.getByUserId(getId(user), { queryProfile: 'minimal' });
        const base = userWithPicture ?? user;
        return { ...base, stripeUser };
    }

    @Patch('password')
    @ApiOperation({ summary: 'Changer le mot de passe' })
    @ApiBody({ type: UpdateUserPasswordDtoSchema })
    @ApiOkResponse({ description: 'Mot de passe mis à jour', schema: { type: 'object', properties: { success: { type: 'boolean' } } } })
    async updateUserPassword(@Body(new ZodValidationPipe(updateUserPasswordSchemaZod)) updateUserPasswordDto: UpdateUserPasswordDto, @LoggedUser() user: User) {
        const validatedUser = await this.userService.validateUser(user.email, updateUserPasswordDto.password);
        if (!validatedUser) {
            throw new Error('Current password is incorrect');
        }
        await this.userService.updatePassword(getId(user), updateUserPasswordDto.newPassword);
        return { success: true };
    }
}
