import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { TenantsModule } from './tenants/tenants.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { MpesaModule } from './mpesa/mpesa.module';
import { ReceiptsModule } from './receipts/receipts.module';

@Module({
  imports: [DatabaseModule, TenantsModule, UsersModule, AuthModule, ProductsModule, OrdersModule, MpesaModule, ReceiptsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
