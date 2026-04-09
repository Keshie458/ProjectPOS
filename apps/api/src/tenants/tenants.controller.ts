import { Controller, Post, Get, Body, Patch, Param} from '@nestjs/common';
import { TenantsService } from './tenants.service';

@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  // This handles POST requests to http://localhost:3001/tenants
  @Post()
  async createShop(@Body() body: { name: string; phone: string }) {
    return this.tenantsService.createTenant(body.name, body.phone);
  }

  // This handles GET requests to http://localhost:3001/tenants
  @Get()
  async getShops() {
    return this.tenantsService.getAllTenants();
  }

  @Patch(':id')
    async updateTenant(@Param('id') id: string, @Body() body: any) {
    return this.tenantsService.update(id, body);
  }
}