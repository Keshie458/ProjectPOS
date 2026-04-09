import { Injectable, HttpException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';

// TypeScript definitions to prevent compilation errors
export interface TenantMpesaConfig {
  id: string;
  mpesaConsumerKey: string;
  mpesaConsumerSecret: string;
  mpesaShortcode: string;
  mpesaPasskey: string;
}

export interface StkPushDto {
  amount: number;
  phone: string;
  orderId: string;
}

@Injectable()
export class MpesaService {
  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) { }

  async getAccessToken(consumerKey: string, consumerSecret: string) {
    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
    try {
      const { data } = await this.http.axiosRef.get(
        'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
        { headers: { Authorization: `Basic ${auth}` } }
      );
      return data.access_token;
    } catch (error: any) {
      console.error('M-Pesa Auth Error:', error.response?.data || error.message);
      throw new HttpException('Failed to authenticate with Daraja: ' + JSON.stringify(error.response?.data || error.message), 500);
    }
  }

  async stkPush(params: StkPushDto, tenant: TenantMpesaConfig) {
    const token = await this.getAccessToken(
      tenant.mpesaConsumerKey,
      tenant.mpesaConsumerSecret
    );

    // Safaricom requires timestamp format: YYYYMMDDHHmmss
    const timestamp = new Date().toISOString().replace(/[-T:.Z]/g, '').slice(0, 14);
    const password = Buffer.from(
      `${tenant.mpesaShortcode}${tenant.mpesaPasskey}${timestamp}`
    ).toString('base64');

    // Your Railway API URL or Ngrok url for local testing
    const apiUrl = this.config.get<string>('API_URL') || 'https://mydomain.com';

    try {
      const { data } = await this.http.axiosRef.post(
        'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
        {
          BusinessShortCode: tenant.mpesaShortcode,
          Password: password,
          Timestamp: timestamp,
          TransactionType: 'CustomerPayBillOnline',
          Amount: params.amount,
          PartyA: params.phone,
          PartyB: tenant.mpesaShortcode,
          PhoneNumber: params.phone,
          CallBackURL: `${apiUrl}/mpesa/callback/${tenant.id}/${params.orderId}`,
          AccountReference: params.orderId,
          TransactionDesc: 'POS Payment'
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return data;
    } catch (error: any) {
      console.error('STK Push Error:', error.response?.data || error.message);
      throw new HttpException('STK Push failed to initiate: ' + JSON.stringify(error.response?.data || error.message), 500);
    }
  }
}