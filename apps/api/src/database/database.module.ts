import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '../drizzle/schema';

@Global() // This makes the database available everywhere in our app
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })], // This loads your .env file
  providers: [
    {
      provide: 'DB_CONNECTION',
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        // Grab the URL from your .env file
        const connectionString = configService.get<string>('DATABASE_URL');
        // Connect to Supabase
        const queryClient = postgres(connectionString!);
        // Hand the connection over to Drizzle
        return drizzle(queryClient, { schema });
      },
    },
  ],
  exports: ['DB_CONNECTION'],
})
export class DatabaseModule {}