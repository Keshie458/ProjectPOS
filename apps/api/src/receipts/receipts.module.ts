import { Module } from '@nestjs/common';
import { ReceiptsService } from './receipts.service';
import { ReceiptsController } from './receipts.controller';
import { DatabaseModule } from '../database/database.module'; // Add this

@Module({
  imports: [DatabaseModule], // Add DatabaseModule here
  controllers: [ReceiptsController],
  providers: [ReceiptsService],
})
export class ReceiptsModule {}