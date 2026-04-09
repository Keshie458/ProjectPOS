import { Controller, Get, Param, Res, HttpStatus } from '@nestjs/common';
import * as express from 'express';
import { ReceiptsService } from './receipts.service';

@Controller('receipts')
export class ReceiptsController {
    constructor(private readonly receiptsService: ReceiptsService) { }

    // GET /receipts/:orderId
    @Get(':orderId')
    async downloadReceipt(@Param('orderId') orderId: string, @Res() res: express.Response) {
        try {
            const buffer = await this.receiptsService.generateThermalReceipt(orderId);

            res.set({
                'Content-Type': 'application/pdf',
                'Content-Disposition': `inline; filename="receipt-${orderId}.pdf"`,
                'Content-Length': buffer.length,
            });

            res.end(buffer);
        } catch (error) {
            res.status(HttpStatus.NOT_FOUND).send('Receipt generation failed.');
        }
    }
}