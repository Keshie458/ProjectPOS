import { Controller, Post, Body, Param, Res, HttpStatus, Inject } from '@nestjs/common';
import express from 'express';
import { eq } from 'drizzle-orm';
import * as schema from '../drizzle/schema';
import { MpesaService } from './mpesa.service';

@Controller('mpesa')
export class MpesaController {

    // Inject the database connection and M-Pesa service
    constructor(
        @Inject('DB_CONNECTION') private db: any,
        private readonly mpesaService: MpesaService,
    ) { }

    // The route now catches the orderId we attached in the service
    @Post('callback/:tenantId/:orderId')
    async mpesaCallback(
        @Param('tenantId') tenantId: string,
        @Param('orderId') orderId: string,
        @Body() body: any,
        @Res() res: express.Response
    ) {
        const callbackData = body?.Body?.stkCallback;

        if (!callbackData) {
            return res.status(HttpStatus.BAD_REQUEST).send('Invalid Safaricom payload');
        }

        const resultCode = callbackData.ResultCode;

        if (resultCode === 0) {
            const metadata = callbackData.CallbackMetadata?.Item;
            const receiptItem = metadata?.find(item => item.Name === 'MpesaReceiptNumber');
            const amountItem = metadata?.find(item => item.Name === 'Amount');

            const receiptNumber = receiptItem?.Value;
            const amountPaid = amountItem?.Value;

            // Update the order status to "paid" and save the M-Pesa receipt number
            await this.db.update(schema.orders)
                .set({
                    status: 'paid',
                    paymentMethod: `mpesa - ${receiptNumber}`
                })
                .where(eq(schema.orders.id, orderId));

            console.log(`✅ SUCCESS! Order ${orderId} marked as paid. M-Pesa Receipt: ${receiptNumber}`);

        } else {
            const desc = callbackData.ResultDesc;
            console.log(`❌ FAILED: Transaction for Order ${orderId} failed - ${desc}`);

            // Mark as failed so the POS terminal knows to reject the cart
            await this.db.update(schema.orders)
                .set({ status: 'failed' })
                .where(eq(schema.orders.id, orderId));
        }

        // Acknowledge receipt to Daraja
        return res.status(HttpStatus.OK).json({
            ResultCode: 0,
            ResultDesc: "Accepted"
        });

    }
    @Post('stk-push')
    async triggerStkPush(@Body() body: { tenantId: string; amount: number; phone: string; orderId: string }) {
        // 1. Fetch the tenant's M-Pesa config from the DB
        const tenantResult = await this.db.select().from(schema.tenants)
            .where(eq(schema.tenants.id, body.tenantId));

        if (!tenantResult.length) throw new Error('Tenant not found');

        // 2. Fire the push using the service we built
        return this.mpesaService.stkPush(
            { amount: body.amount, phone: body.phone, orderId: body.orderId },
            tenantResult[0]
        );
    }
}