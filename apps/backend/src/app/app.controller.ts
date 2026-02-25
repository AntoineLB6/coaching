import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('App')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Health / racine API' })
  @ApiOkResponse({ description: 'Message de bienvenue', schema: { type: 'object', properties: { message: { type: 'string' } } } })
  getData() {
    return this.appService.getData();
  }
}
