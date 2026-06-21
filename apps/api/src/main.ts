import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ZodValidationPipe } from 'nestjs-zod';
import { AppModule } from './app.module';
import { auditContextMiddleware } from './audit/audit-context';

// NOTE: nestjs-zod's patchNestJsSwagger() deep-imports a @nestjs/swagger
// internal that v11's exports map no longer exposes, so we skip it. Swagger
// still documents routes; Zod DTO bodies just render without full schema
// detail until nestjs-zod ships v11 compatibility.

async function bootstrap() {
  // Better Auth needs the raw request body; @thallesp/nestjs-better-auth
  // re-adds JSON/urlencoded parsing for non-auth routes (see AuthModule.forRoot).
  const app = await NestFactory.create(AppModule, { bodyParser: false });

  // Open an ALS scope per request so AuditService can read ip/user-agent.
  app.use(auditContextMiddleware);

  // Domain routes live under /api; the scaffold's GET / stays at the root so
  // the run-api smoke check (Hello World!) keeps working.
  app.setGlobalPrefix('api', { exclude: ['/'] });
  app.useGlobalPipes(new ZodValidationPipe());
  app.enableCors({
    origin: (
      process.env.CORS_ORIGINS ?? 'http://localhost:3000,http://localhost:3001'
    )
      .split(',')
      .map((s) => s.trim()),
    credentials: true,
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('A la orden API')
    .setDescription('Seeker discovery slice')
    .setVersion('0.1')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
