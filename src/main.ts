import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '../config/config.service';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Global validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strips unknown properties
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Serve static assets
  app.useStaticAssets(join(process.cwd(), 'public'));

  // Set views directory using project root (works in dev & prod)
  app.setBaseViewsDir(join(process.cwd(), 'views'));

  // EJS view engine
  app.setViewEngine('ejs');

  // Config service
  const configService = app.get(ConfigService);
  const port = configService.port || 3001;

  app.enableCors({
    origin: configService.frontendUrl,
    credentials: true,
  });

  await app.listen(port);

  // ✅ Log APP_URL in terminal
  console.log(`\n APP_URL=http://localhost:${port}\n`);
  console.log(`Chatbot server running on port ${port}`);
}

bootstrap();
