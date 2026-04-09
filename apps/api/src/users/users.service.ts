import { Injectable, Inject } from '@nestjs/common';
import * as schema from '../drizzle/schema';

@Injectable()
export class UsersService {
    constructor(@Inject('DB_CONNECTION') private db: any) { }

    // Function to create a new user
    async createUser(tenantId: string, email: string, role: string, authId: string) {
        const newUser = await this.db.insert(schema.users).values({
            tenantId,
            email,
            role,
            authId,
        }).returning();

        return newUser[0];
    }

    // Function to get all users
    async getAllUsers() {
        return await this.db.select().from(schema.users);
    }
}
