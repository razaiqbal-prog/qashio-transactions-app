import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@ApiTags('categories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new category' })
  @ApiCreatedResponse({ description: 'Category created successfully' })
  create(
    @Body() createCategoryDto: CreateCategoryDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.categoriesService.create(createCategoryDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all categories' })
  @ApiOkResponse({ description: 'List of categories returned successfully' })
  findAll(@CurrentUser() user: UserEntity) {
    return this.categoriesService.findAll(user);
  }

  @Get(':uuid')
  @ApiOperation({ summary: 'Get a category by UUID' })
  @ApiOkResponse({ description: 'Category found' })
  @ApiParam({ name: 'uuid', type: String, description: 'Category UUID' })
  findOne(
    @Param('uuid', new ParseUUIDPipe()) uuid: string,
    @CurrentUser() user: UserEntity,
  ) {
    return this.categoriesService.findOne(uuid, user);
  }

  @Patch(':uuid')
  @ApiOperation({ summary: 'Update a category' })
  @ApiOkResponse({ description: 'Category updated successfully' })
  @ApiParam({ name: 'uuid', type: String, description: 'Category UUID' })
  update(
    @Param('uuid', new ParseUUIDPipe()) uuid: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.categoriesService.update(uuid, updateCategoryDto, user);
  }

  @Delete(':uuid')
  @ApiOperation({ summary: 'Delete a category' })
  @ApiNoContentResponse({ description: 'Category deleted successfully' })
  @ApiParam({ name: 'uuid', type: String, description: 'Category UUID' })
  remove(
    @Param('uuid', new ParseUUIDPipe()) uuid: string,
    @CurrentUser() user: UserEntity,
  ) {
    return this.categoriesService.remove(uuid, user);
  }
}

