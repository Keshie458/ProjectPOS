import { Injectable, Inject } from '@nestjs/common';
import * as schema from '../drizzle/schema';

@Injectable()
export class OrdersService {
  constructor(@Inject('DB_CONNECTION') private db: any) { }

  // Process a new POS checkout
  async createSale(tenantId: string, userId: string, orderData: { totalAmount: number; paymentMethod: string; status: string; items: any[] }) {

    // Create the order with cart items stored in the JSON column
    const [newOrder] = await this.db.insert(schema.orders).values({
      tenantId,
      userId,
      totalAmount: orderData.totalAmount,
      paymentMethod: orderData.paymentMethod,
      status: orderData.status,
      items: orderData.items,
    }).returning();

    return newOrder;
  }
}
