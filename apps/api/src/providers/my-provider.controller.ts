import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import type { ProviderDetail } from '@a-la-orden/validation';
import { ProvidersService } from './providers.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import {
  ProviderDetailDto,
  ProviderProfileInputDto,
  ProviderServiceInputDto,
  ProviderServiceUpdateDto,
} from './dto/provider.dto';

/**
 * The signed-in provider's own profile + services. Separate base path
 * (/api/provider) from public discovery (/api/providers) to avoid the
 * /providers/:id route collision. Gated to PROVIDER/BOTH.
 */
@ApiTags('my-provider')
@Roles('PROVIDER', 'BOTH')
@UseGuards(RolesGuard)
@Controller('provider')
export class MyProviderController {
  constructor(private readonly providers: ProvidersService) {}

  @Get('profile')
  @ApiOperation({
    summary: "Get the caller's provider profile (null if unset)",
  })
  @ApiOkResponse({ type: ProviderDetailDto })
  getProfile(@Session() session: UserSession): Promise<ProviderDetail | null> {
    return this.providers.getMine(session.user.id);
  }

  @Put('profile')
  @ApiOperation({ summary: 'Create or update the caller’s provider profile' })
  @ApiOkResponse({ type: ProviderDetailDto })
  upsertProfile(
    @Session() session: UserSession,
    @Body() body: ProviderProfileInputDto,
  ): Promise<ProviderDetail> {
    return this.providers.upsertProfile(session.user.id, body);
  }

  @Post('services')
  @ApiOperation({ summary: 'Add a service to the caller’s profile' })
  @ApiOkResponse({ type: ProviderDetailDto })
  addService(
    @Session() session: UserSession,
    @Body() body: ProviderServiceInputDto,
  ): Promise<ProviderDetail> {
    return this.providers.addService(session.user.id, body);
  }

  @Patch('services/:id')
  @ApiOperation({ summary: 'Update one of the caller’s services' })
  @ApiOkResponse({ type: ProviderDetailDto })
  updateService(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ProviderServiceUpdateDto,
  ): Promise<ProviderDetail> {
    return this.providers.updateService(session.user.id, id, body);
  }

  @Delete('services/:id')
  @ApiOperation({ summary: 'Delete one of the caller’s services' })
  @ApiOkResponse({ type: ProviderDetailDto })
  deleteService(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ProviderDetail> {
    return this.providers.deleteService(session.user.id, id);
  }
}
