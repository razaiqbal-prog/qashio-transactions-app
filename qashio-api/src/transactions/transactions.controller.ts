import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionQueryDto } from './dto/transaction-query.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { TransactionsService } from './transactions.service';

@ApiTags('transactions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new transaction' })
  @ApiCreatedResponse({ description: 'Transaction created successfully' })
  create(
    @Body() createTransactionDto: CreateTransactionDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.transactionsService.create(createTransactionDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all transactions with pagination and filters' })
  @ApiOkResponse({ description: 'List of transactions returned successfully' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'sortBy', required: false, type: String, description: 'Sort field' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Sort order' })
  @ApiQuery({ name: 'type', required: false, enum: ['income', 'expense'], description: 'Filter by type' })
  @ApiQuery({ name: 'categoryId', required: false, type: String, description: 'Filter by category ID' })
  @ApiQuery({ name: 'dateFrom', required: false, type: String, description: 'Start date (ISO string)' })
  @ApiQuery({ name: 'dateTo', required: false, type: String, description: 'End date (ISO string)' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search in notes and category names' })
  findAll(
    @Query() query: TransactionQueryDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.transactionsService.findAll(query, user);
  }

  @Get(':uuid')
  @ApiOperation({ summary: 'Get a transaction by UUID' })
  @ApiOkResponse({ description: 'Transaction found' })
  @ApiParam({ name: 'uuid', type: String, description: 'Transaction UUID' })
  findOne(
    @Param('uuid', new ParseUUIDPipe()) uuid: string,
    @CurrentUser() user: UserEntity,
  ) {
    return this.transactionsService.findOne(uuid, user);
  }

  @Put(':uuid')
  @ApiOperation({ summary: 'Update a transaction' })
  @ApiOkResponse({ description: 'Transaction updated successfully' })
  @ApiParam({ name: 'uuid', type: String, description: 'Transaction UUID' })
  update(
    @Param('uuid', new ParseUUIDPipe()) uuid: string,
    @Body() updateTransactionDto: UpdateTransactionDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.transactionsService.update(uuid, updateTransactionDto, user);
  }

  @Delete(':uuid')
  @ApiOperation({ summary: 'Delete a transaction' })
  @ApiNoContentResponse({ description: 'Transaction deleted successfully' })
  @ApiParam({ name: 'uuid', type: String, description: 'Transaction UUID' })
  remove(
    @Param('uuid', new ParseUUIDPipe()) uuid: string,
    @CurrentUser() user: UserEntity,
  ) {
    return this.transactionsService.remove(uuid, user);
  }
}

