import { Controller, Post, Get, Body, Param, Patch, Delete } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) { }

  // POST /products - Add a new item
  @Post()
  async createProduct(@Body() body: { tenantId: string; name: string; price: number; barcode: string; stockQty?: number }) {
    return this.productsService.create(body.tenantId, {
      name: body.name,
      price: body.price,
      barcode: body.barcode,
      stockQty: body.stockQty ?? 0,
    });
  }

  // GET /products/:tenantId - View inventory
  @Get(':tenantId')
  async getProducts(@Param('tenantId') tenantId: string) {
    return this.productsService.findAll(tenantId);
  }

  @Patch(':id')
  async updateProduct(@Param('id') id: string, @Body() body: any) {
    return this.productsService.update(id, body);
  }

  @Delete(':id')
  async deleteProduct(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}