import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type {
  PaginatedProviderSummary,
  ProviderDetail,
} from '@a-la-orden/validation';
import { ProvidersService } from './providers.service';
import {
  PaginatedProviderSummaryDto,
  ProviderDetailDto,
  ProviderSearchQueryDto,
} from './dto/provider.dto';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@AllowAnonymous()
@ApiTags('providers')
@Controller('providers')
export class ProvidersController {
  constructor(private readonly providers: ProvidersService) {}

  @Get()
  @ApiOperation({ summary: 'Search providers within a geo radius' })
  @ApiOkResponse({ type: PaginatedProviderSummaryDto })
  search(
    @Query() query: ProviderSearchQueryDto,
  ): Promise<PaginatedProviderSummary> {
    return this.providers.search(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a provider profile with its services' })
  @ApiOkResponse({ type: ProviderDetailDto })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ProviderDetail> {
    return this.providers.findById(id);
  }
}
