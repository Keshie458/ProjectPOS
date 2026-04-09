import { Injectable, Inject } from '@nestjs/common';
import * as schema from '../drizzle/schema';
import { eq, and } from 'drizzle-orm';

@Injectable()
export class ProductsService {
  constructor(@Inject('DB_CONNECTION') private db: any) {}

  // Create a product for a specific shop
  async create(tenantId: string, data: any) {
    return await this.db.insert(schema.products).values({
      ...data,
      tenantId,
    }).returning();
  }

  // Get only the products belonging to THIS shop 
  async findAll(tenantId: string) {
    return await this.db.select().from(schema.products)
      .where(eq(schema.products.tenantId, tenantId));
  }

  async update(id: string, data: any) {
  return await this.db.update(schema.products)
    .set(data)
    .where(eq(schema.products.id, id))
    .returning();
}

async remove(id: string) {
  return await this.db.delete(schema.products)
    .where(eq(schema.products.id, id))
    .returning();
}
}