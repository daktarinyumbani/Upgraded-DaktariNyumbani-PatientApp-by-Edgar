import axios from 'axios';
import {
  AT_USERNAME,
  AT_API_KEY,
  AT_BASE_URL,
  AT_SENDER_ID,
} from '@env';

export type SendSMSResponse =
  | {
      success: true;
      data?: any;
    }
  | {
      success: false;
      error: any;
      data?: any;
    };

export const sendSMS = async (
  phone: string,
  message: string,
): Promise<SendSMSResponse> => {
  try {
    const body = new URLSearchParams();

    body.append('username', AT_USERNAME);
    body.append('to', phone);
    body.append('message', message);

    if (AT_SENDER_ID) {
      body.append('from', AT_SENDER_ID);
    }

    const response = await axios.post(AT_BASE_URL, body.toString(), {
      headers: {
        apikey: AT_API_KEY,
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      timeout: 15000,
    });

    const result = response.data;

    console.log('AFRICASTALKING RESPONSE:', result);

    const recipients = result?.SMSMessageData?.Recipients;

    if (!Array.isArray(recipients) || recipients.length === 0) {
      return {
        success: false,
        error: "Invalid Africa's Talking response",
        data: result,
      };
    }

    const failed = recipients.filter((recipient: any) => {
      const status = String(recipient?.status || '').toLowerCase();

      return status !== 'success' && status !== 'sent' && status !== 'queued';
    });

    if (failed.length > 0) {
      return {
        success: false,
        error: failed,
        data: result,
      };
    }

    return {
      success: true,
      data: result,
    };
  } catch (error: any) {
    console.log('AFRICASTALKING ERROR:', {
      message: error?.message,
      status: error?.response?.status,
      data: error?.response?.data,
    });

    return {
      success: false,
      error: error?.response?.data || error?.message || 'SMS request failed',
    };
  }
};