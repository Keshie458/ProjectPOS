import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { eq } from 'drizzle-orm';
import * as schema from '../drizzle/schema';

@Injectable()
export class ReceiptsService {
  constructor(@Inject('DB_CONNECTION') private db: any) { }

  async generateThermalReceipt(orderId: string): Promise<Buffer> {
    // 1. Fetch the main receipt data
    const orderResult = await this.db.select().from(schema.orders)
      .where(eq(schema.orders.id, orderId));

    if (!orderResult.length) {
      throw new NotFoundException('Order not found');
    }
    const order = orderResult[0];

    // 2. Fetch the items purchased from the JSON column directly
    const items = order.items || [];

    // 3. Draw the PDF
    return new Promise((resolve) => {
      // 80mm thermal paper is approximately 226 points wide
      const doc = new PDFDocument({ margin: 15, size: [226, 400] });
      const buffers: Buffer[] = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      // --- Receipt Layout ---
      doc.fontSize(14).text('Faiths Tech Shop', { align: 'center' });
      doc.fontSize(10).text('Thank you for your business!', { align: 'center' });
      doc.moveDown();

      doc.text(`Receipt: ${order.id.split('-')[0].toUpperCase()}`); // Shortened ID
      doc.text(`Date: ${new Date(order.createdAt).toLocaleString()}`);
      doc.text('-----------------------------------');

      (items as any[]).forEach(item => {
        doc.text(`- ${item.name || 'Product'} ${item.brand ? `(${item.brand})` : ''}`);
        doc.text(`${parseFloat(item.price).toLocaleString()} Ksh`, { align: 'right' });
      });

      doc.text('-----------------------------------');
      doc.fontSize(12).text(`TOTAL: ${order.totalAmount} Ksh`, { align: 'right' });
      doc.fontSize(10).text(`Paid via: ${order.paymentMethod.toUpperCase()}`);

      doc.end();
    });
  }
}