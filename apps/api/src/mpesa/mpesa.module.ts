import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { MpesaService } from './mpesa.service';
import { MpesaController } from './mpesa.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [HttpModule, ConfigModule, DatabaseModule],
  controllers: [MpesaController],
  providers: [MpesaService],
  exports: [MpesaService], // Allows the Orders module to use this during checkout
})
export class MpesaModule {}