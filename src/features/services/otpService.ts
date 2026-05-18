import {sendSMS} from './africastalking';

export type SendOTPResponse =
  | {
      success: true;
      otp: string;
      message: string;
      data?: any;
    }
  | {
      success: false;
      message: string;
      error?: any;
      data?: any;
    };

export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const sendOTP = async (phone: string): Promise<SendOTPResponse> => {
  const otp = generateOTP();
  const message = `Your verification code is ${otp}. Do not share it with anyone.`;

  try {
    console.log('Sending OTP to:', phone);

    const res = await sendSMS(phone, message);

    console.log('sendSMS response:', res);

    if (!res.success) {
      console.error('Failed to send OTP:', res.error);

      return {
        success: false,
        message: extractAfricaTalkingError(res.error),
        error: res.error,
        data: res.data,
      };
    }

    return {
      success: true,
      otp,
      message: 'OTP sent successfully.',
      data: res.data,
    };
  } catch (error: any) {
    console.error('Error in sendOTP:', error?.response?.data || error.message);

    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.message ||
        'Unable to send OTP right now.',
      error,
    };
  }
};

const extractAfricaTalkingError = (error: any): string => {
  if (Array.isArray(error) && error.length > 0) {
    const firstError = error[0];

    return (
      firstError?.status ||
      firstError?.statusCode ||
      firstError?.message ||
      'Africa’s Talking failed to send SMS.'
    ).toString();
  }

  if (typeof error === 'string') {
    return error;
  }

  if (error?.SMSMessageData?.Message) {
    return error.SMSMessageData.Message;
  }

  if (error?.message) {
    return error.message;
  }

  return 'Africa’s Talking failed to send SMS.';
};