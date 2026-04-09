import { Controller, Post, Get, Body } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    // This handles POST requests to http://localhost:3000/users
    @Post()
    async createUser(@Body() body: { tenantId: string; email: string; role: string; authId: string }) {
        return this.usersService.createUser(body.tenantId, body.email, body.role, body.authId);
    }

    // This handles GET requests to http://localhost:3000/users
    @Get()
    async getUsers() {
        return this.usersService.getAllUsers();
    }
}
