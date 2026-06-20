import { Body, Controller, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import type { CurrentUser } from '@a-la-orden/validation';
import { AccountService } from './account.service';
import { CurrentUserDto, RoleSelectionDto } from './dto/account.dto';

@ApiTags('account')
@Controller('account')
export class AccountController {
  constructor(private readonly account: AccountService) {}

  @Post('role')
  @ApiOperation({ summary: 'Choose a role (onboarding)' })
  @ApiOkResponse({ type: CurrentUserDto })
  setRole(
    @Session() session: UserSession,
    @Body() body: RoleSelectionDto,
  ): Promise<CurrentUser> {
    return this.account.setRole(session.user.id, body);
  }
}
