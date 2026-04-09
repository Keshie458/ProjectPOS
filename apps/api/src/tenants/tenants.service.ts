import { Injectable, Inject } from '@nestjs/common';
import * as schema from '../drizzle/schema';
import { eq } from 'drizzle-orm';


@Injectable()
export class TenantsService {
  // This brings in that DB_CONNECTION we made earlier
  constructor(@Inject('DB_CONNECTION') private db: any) { }

  // Function to create a new shop
  async createTenant(name: string, phone: string) {
    const newTenant = await this.db.insert(schema.tenants).values({
      name: name,
      phone: phone,
      plan: 'free', // Default plan for new signups
    }).returning(); // .returning() tells Postgres to send back the created row

    return newTenant[0];
  }

  // Function to get all shops
  async getAllTenants() {
    return await this.db.select().from(schema.tenants);
  }

  // Function to update a tenant by ID
  async update(id: string, data: any) {
    return await this.db.update(schema.tenants)
      .set(data)
      .where(eq(schema.tenants.id, id))
      .returning();
  }
}