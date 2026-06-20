import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { validateEnv } from './config/env';
import { auth } from './auth/auth';
import { RolesGuard } from './auth/guards/roles.guard';
import { PrismaModule } from './prisma/prisma.module';
import { AccountModule } from './account/account.module';
import { CategoriesModule } from './categories/categories.module';
import { ProvidersModule } from './providers/providers.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    // Better Auth mounts /api/auth/* and registers the global default-deny
    // AuthGuard. It re-adds body parsing for non-auth routes (main.ts disables
    // the built-in parser so Better Auth can read raw bodies).
    AuthModule.forRoot({
      auth,
      bodyParser: { json: { limit: '2mb' }, rawBody: true },
    }),
    PrismaModule,
    AccountModule,
    CategoriesModule,
    ProvidersModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Runs after Better Auth's guard; only acts on @Roles()-decorated routes.
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
