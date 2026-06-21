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
import type { Message } from '@a-la-orden/validation';
import { MessagingService } from './messaging.service';
import { MessageDto, MessageInputDto } from './dto/message.dto';

@ApiTags('messaging')
@Controller('bookings/:bookingId/messages')
export class MessagingController {
  constructor(private readonly messaging: MessagingService) {}

  @Get()
  @ApiOperation({ summary: 'List messages on a booking (participants only)' })
  @ApiOkResponse({ type: MessageDto, isArray: true })
  list(
    @Session() session: UserSession,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ): Promise<Message[]> {
    return this.messaging.list(session.user.id, bookingId);
  }

  @Post()
  @ApiOperation({ summary: 'Send a message on a booking (participants only)' })
  @ApiOkResponse({ type: MessageDto })
  send(
    @Session() session: UserSession,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @Body() body: MessageInputDto,
  ): Promise<Message> {
    return this.messaging.send(session.user.id, bookingId, body);
  }
}
