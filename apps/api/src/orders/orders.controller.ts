import { Controller, Post, Body, HttpException, HttpStatus, Inject, Get, Param } from '@nestjs/common';
import { orders, products } from '../drizzle/schema';
import { eq, desc, sql } from 'drizzle-orm';

@Controller('orders')
export class OrdersController {
  constructor(@Inject('DB_CONNECTION') private db: any) { }

  @Post()
  async createOrder(@Body() body: any) {
    try {
      // Start a Database Transaction (All-or-Nothing)
      const result = await this.db.transaction(async (tx: any) => {

        // 1. Save the Order to the database
        const newOrder = await tx.insert(orders).values({
          tenantId: body.tenantId,
          userId: body.userId,
          totalAmount: body.totalAmount,
          paymentMethod: body.paymentMethod,
          status: body.status,
          // Store checkout metadata like discount inside the JSON items array container
          items: {
            products: body.items,
            discountAmount: body.discountAmount || 0,
            discountType: body.discountType || 'FLAT'
          },
        }).returning();

        // 2. Loop through the cart and deduct stock for each item
        for (const item of body.items) {
          const qty = item.quantity || 1; // Use quantity from cart, default to 1
          await tx.update(products)
            .set({
              stockQty: sql`${products.stockQty} - ${qty}`
            })
            .where(eq(products.id, item.id));
        }

        // If everything above succeeds, commit the transaction and return the order
        return newOrder[0];
      });

      return result;

    } catch (error) {
      console.error("Transaction Error (Order/Stock):", error);
      throw new HttpException('Failed to process order', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('detail/:id')
  async getOrderById(@Param('id') id: string) {
    try {
      const orderData = await this.db.select()
        .from(orders)
        .where(eq(orders.id, id))
        .limit(1);

      if (!orderData.length) {
        throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
      }

      return orderData[0];
    } catch (error) {
      console.error("Failed to fetch order:", error);
      if (error instanceof HttpException) throw error;
      throw new HttpException('Failed to fetch order', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get(':tenantId')
  async getOrders(@Param('tenantId') tenantId: string) {
    try {
      const shopOrders = await this.db.select()
        .from(orders)
        .where(eq(orders.tenantId, tenantId))
        .orderBy(desc(orders.createdAt)); // Newest sales first!

      return shopOrders;
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      throw new HttpException('Failed to fetch orders', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
