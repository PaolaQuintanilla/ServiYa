import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import type {
  AdminUser,
  AdminProvider,
  AuditLog,
  Booking,
  Message,
} from '@a-la-orden/validation';
import { AdminService } from './admin.service';
import { MessagingService } from '../messaging/messaging.service';
import { MessageDto } from '../messaging/dto/message.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import {
  AdminUserDto,
  AdminProviderDto,
  AuditLogDto,
  AdminBookingDto,
  ProviderAvailabilityInputDto,
} from './dto/admin.dto';

/**
 * Internal admin panel API. Whole controller gated to ADMIN — RolesGuard runs
 * after Better Auth's global guard has set request.user.
 */
@ApiTags('admin')
@Roles('ADMIN')
@UseGuards(RolesGuard)
@Controller('admin')
export class AdminController {
  constructor(
    private readonly admin: AdminService,
    private readonly messaging: MessagingService,
  ) {}

  @Get('users')
  @ApiOperation({ summary: 'List users (newest first)' })
  @ApiOkResponse({ type: AdminUserDto, isArray: true })
  listUsers(): Promise<AdminUser[]> {
    return this.admin.listUsers();
  }

  @Get('providers')
  @ApiOperation({ summary: 'List provider profiles (newest first)' })
  @ApiOkResponse({ type: AdminProviderDto, isArray: true })
  listProviders(): Promise<AdminProvider[]> {
    return this.admin.listProviders();
  }

  @Get('bookings')
  @ApiOperation({ summary: 'List bookings (newest first)' })
  @ApiOkResponse({ type: AdminBookingDto, isArray: true })
  listBookings(): Promise<Booking[]> {
    return this.admin.listBookings();
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'List audit-log entries (newest first)' })
  @ApiOkResponse({ type: AuditLogDto, isArray: true })
  listAuditLogs(): Promise<AuditLog[]> {
    return this.admin.listAuditLogs();
  }

  @Get('bookings/:id/messages')
  @ApiOperation({ summary: "Read a booking's message thread (moderation)" })
  @ApiOkResponse({ type: MessageDto, isArray: true })
  listBookingMessages(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Message[]> {
    return this.messaging.listForAdmin(id);
  }

  @Patch('providers/:id/availability')
  @ApiOperation({ summary: "Force a provider's availability on/off" })
  @ApiOkResponse({ type: AdminProviderDto })
  setProviderAvailability(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ProviderAvailabilityInputDto,
  ): Promise<AdminProvider> {
    return this.admin.setProviderAvailability(
      session.user.id,
      id,
      body.isAvailable,
    );
  }
}
