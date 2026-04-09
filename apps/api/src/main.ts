import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // ADD THIS LINE: This allows Next.js (port 3001) to talk to NestJS (port 3000)
  app.enableCors();

  await app.listen(3000);
}
bootstrap();