import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import type { Booking } from '@a-la-orden/validation';
import { BookingsService } from './bookings.service';
import { BookingDto, BookingRequestInputDto } from './dto/booking.dto';

@ApiTags('bookings')
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Request a booking for a service' })
  @ApiOkResponse({ type: BookingDto })
  create(
    @Session() session: UserSession,
    @Body() body: BookingRequestInputDto,
  ): Promise<Booking> {
    return this.bookings.create(session.user.id, body);
  }

  @Get()
  @ApiOperation({ summary: 'My bookings (as seeker)' })
  @ApiOkResponse({ type: BookingDto, isArray: true })
  listMine(@Session() session: UserSession): Promise<Booking[]> {
    return this.bookings.listMine(session.user.id);
  }

  // Declared before :id so "incoming" isn't parsed as a uuid param.
  @Get('incoming')
  @ApiOperation({ summary: 'Incoming bookings (as provider)' })
  @ApiOkResponse({ type: BookingDto, isArray: true })
  listIncoming(@Session() session: UserSession): Promise<Booking[]> {
    return this.bookings.listIncoming(session.user.id);
  }

  @Get(':id')
  @ApiOkResponse({ type: BookingDto })
  getOne(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Booking> {
    return this.bookings.getOne(session.user.id, id);
  }

  @Post(':id/accept')
  accept(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Booking> {
    return this.bookings.accept(session.user.id, id);
  }

  @Post(':id/reject')
  reject(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Booking> {
    return this.bookings.reject(session.user.id, id);
  }

  @Post(':id/start')
  start(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Booking> {
    return this.bookings.start(session.user.id, id);
  }

  @Post(':id/complete')
  complete(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Booking> {
    return this.bookings.complete(session.user.id, id);
  }

  @Post(':id/cancel')
  cancel(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Booking> {
    return this.bookings.cancel(session.user.id, id);
  }
}
