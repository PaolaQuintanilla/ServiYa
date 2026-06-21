import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { validateEnv } from './config/env';
import { auth } from './auth/auth';
import { PrismaModule } from './prisma/prisma.module';
import { AccountModule } from './account/account.module';
import { CategoriesModule } from './categories/categories.module';
import { ProvidersModule } from './providers/providers.module';
import { BookingsModule } from './bookings/bookings.module';
import { ReviewsModule } from './reviews/reviews.module';
import { AuditModule } from './audit/audit.module';
import { AdminModule } from './admin/admin.module';
import { MessagingModule } from './messaging/messaging.module';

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
    AuditModule,
    AccountModule,
    CategoriesModule,
    ProvidersModule,
    BookingsModule,
    ReviewsModule,
    AdminModule,
    MessagingModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
