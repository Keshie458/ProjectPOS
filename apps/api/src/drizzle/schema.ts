import { pgTable, uuid, varchar, timestamp, pgEnum, decimal, integer, json } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// These are the allowed choices for plans and roles
export const planEnum = pgEnum('plan', ['free', 'plus', 'pro']);
export const roleEnum = pgEnum('role', ['owner', 'manager', 'cashier']);

// 1. TENANTS TABLE (The Shops)
export const tenants = pgTable('tenants', {
    id: varchar('id', { length: 255 }).primaryKey(),
    name: varchar('name', { length: 200 }).notNull(),
    plan: planEnum('plan').default('free').notNull(),
    mpesaShortcode: varchar('mpesa_shortcode', { length: 20 }),
    mpesaConsumerKey: varchar('mpesa_consumer_key'),
    mpesaConsumerSecret: varchar('mpesa_consumer_secret'),
    mpesaPasskey: varchar('mpesa_passkey', { length: 255 }),
    mpesaEnv: varchar('mpesa_env', { length: 20 }).default('sandbox'),
    phone: varchar('phone', { length: 15 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 2. USERS TABLE (The Staff)
export const users = pgTable('users', {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: varchar('tenant_id', { length: 255 }).references(() => tenants.id).notNull(), // This links the user to their specific shop
    authId: uuid('auth_id').notNull(), // This will link to Supabase's login system
    email: varchar('email', { length: 255 }).notNull(),
    role: roleEnum('role').default('cashier').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});
export const products = pgTable('products', {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: varchar('tenant_id', { length: 255 }).references(() => tenants.id).notNull(), // Multi-tenant link 
    name: varchar('name', { length: 300 }).notNull(),
    sku: varchar('sku', { length: 100 }),
    barcode: varchar('barcode', { length: 100 }),
    brand: varchar('brand', { length: 100 }),
    price: decimal('price', { precision: 12, scale: 2 }).notNull(),
    costPrice: decimal('cost_price', { precision: 12, scale: 2 }),
    stockQty: integer('stock_qty').default(0),
    reorderAt: integer('reorder_at').default(5), // Threshold for low stock alerts 
    createdAt: timestamp('created_at').defaultNow(),
});
export const orders = pgTable('orders', {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: varchar('tenant_id', { length: 255 }).references(() => tenants.id).notNull(), // Locks sale to your shop
    userId: varchar('user_id', { length: 255 }).notNull(), // The Clerk user ID of the cashier
    totalAmount: decimal('total_amount', { precision: 12, scale: 2 }).notNull(),
    paymentMethod: varchar('payment_method', { length: 50 }).default('cash'),
    status: varchar('status', { length: 50 }).default('completed'),
    items: json('items').default([]).notNull(),
    createdAt: timestamp('created_at').defaultNow(),
});

export const orderItems = pgTable('order_items', {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id').references(() => orders.id).notNull(), // Links to the receipt
    productId: uuid('product_id').references(() => products.id).notNull(), // Links to inventory
    quantity: integer('quantity').notNull(),
    unitPrice: decimal('unit_price', { precision: 12, scale: 2 }).notNull(),
    subtotal: decimal('subtotal', { precision: 12, scale: 2 }).notNull(),
});

// 3. RELATIONS (Telling Drizzle how they connect)
export const tenantsRelations = relations(tenants, ({ many }) => ({
    users: many(users),
}));

export const usersRelations = relations(users, ({ one }) => ({
    tenant: one(tenants, {
        fields: [users.tenantId],
        references: [tenants.id],
    }),
}));