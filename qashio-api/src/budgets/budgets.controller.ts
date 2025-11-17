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
import { BudgetsService } from './budgets.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';

@ApiTags('budgets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('budgets')
export class BudgetsController {
  constructor(private readonly budgetsService: BudgetsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new budget' })
  @ApiCreatedResponse({ description: 'Budget created successfully' })
  create(
    @Body() createBudgetDto: CreateBudgetDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.budgetsService.create(createBudgetDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all budgets' })
  @ApiOkResponse({ description: 'List of budgets returned successfully' })
  findAll(@CurrentUser() user: UserEntity) {
    return this.budgetsService.findAll(user);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get budget summaries with spending vs. budget' })
  @ApiOkResponse({ description: 'Budget summaries returned successfully' })
  getSummaries(@CurrentUser() user: UserEntity) {
    return this.budgetsService.getSummaries(user);
  }

  @Get(':uuid')
  @ApiOperation({ summary: 'Get a budget by UUID' })
  @ApiOkResponse({ description: 'Budget found' })
  @ApiParam({ name: 'uuid', type: String, description: 'Budget UUID' })
  findOne(
    @Param('uuid', new ParseUUIDPipe()) uuid: string,
    @CurrentUser() user: UserEntity,
  ) {
    return this.budgetsService.findOne(uuid, user);
  }

  @Patch(':uuid')
  @ApiOperation({ summary: 'Update a budget' })
  @ApiOkResponse({ description: 'Budget updated successfully' })
  @ApiParam({ name: 'uuid', type: String, description: 'Budget UUID' })
  update(
    @Param('uuid', new ParseUUIDPipe()) uuid: string,
    @Body() updateBudgetDto: UpdateBudgetDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.budgetsService.update(uuid, updateBudgetDto, user);
  }

  @Delete(':uuid')
  @ApiOperation({ summary: 'Delete a budget' })
  @ApiNoContentResponse({ description: 'Budget deleted successfully' })
  @ApiParam({ name: 'uuid', type: String, description: 'Budget UUID' })
  remove(
    @Param('uuid', new ParseUUIDPipe()) uuid: string,
    @CurrentUser() user: UserEntity,
  ) {
    return this.budgetsService.remove(uuid, user);
  }
}

