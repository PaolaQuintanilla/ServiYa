import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AllowAnonymous,
  Session,
  type UserSession,
} from '@thallesp/nestjs-better-auth';
import type { Review } from '@a-la-orden/validation';
import { ReviewsService } from './reviews.service';
import { ReviewDto, ReviewInputDto } from './dto/review.dto';

@ApiTags('reviews')
@Controller()
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Post('bookings/:bookingId/reviews')
  @ApiOperation({ summary: 'Review a completed booking' })
  @ApiOkResponse({ type: ReviewDto })
  create(
    @Session() session: UserSession,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @Body() body: ReviewInputDto,
  ): Promise<Review> {
    return this.reviews.create(session.user.id, bookingId, body);
  }

  @AllowAnonymous()
  @Get('providers/:providerId/reviews')
  @ApiOperation({ summary: 'Public reviews about a provider' })
  @ApiOkResponse({ type: ReviewDto, isArray: true })
  listByProvider(
    @Param('providerId', ParseUUIDPipe) providerId: string,
  ): Promise<Review[]> {
    return this.reviews.listByProvider(providerId);
  }
}
