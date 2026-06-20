import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { ServiceCategoryTree } from '@a-la-orden/validation';
import { CategoriesService } from './categories.service';
import { ServiceCategoryDto } from './dto/service-category.dto';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@AllowAnonymous()
@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  @ApiOperation({
    summary: 'List service categories as a tree',
    description:
      'Returns root categories; each node carries a `children` array of the same shape.',
  })
  @ApiOkResponse({ type: ServiceCategoryDto, isArray: true })
  findAll(): Promise<ServiceCategoryTree[]> {
    return this.categories.findTree();
  }
}
