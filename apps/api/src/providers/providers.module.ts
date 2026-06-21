import { Module } from '@nestjs/common';
import { ProvidersController } from './providers.controller';
import { MyProviderController } from './my-provider.controller';
import { ProvidersService } from './providers.service';
import { ProvidersRepository } from './providers.repository';

@Module({
  controllers: [ProvidersController, MyProviderController],
  providers: [ProvidersService, ProvidersRepository],
})
export class ProvidersModule {}
