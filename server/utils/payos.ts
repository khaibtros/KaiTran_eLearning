/**
 * PayOS configuration and utility functions
 * Handles PayOS payment gateway integration
 */

import PayOS from '@payos/node';

// PayOS configuration
const payOS = new PayOS(
  process.env.PAYOS_CLIENT_ID!,
  process.env.PAYOS_API_KEY!,
  process.env.PAYOS_CHECKSUM_KEY!
);

export interface PayOSPaymentData {
  orderCode: number;
  amount: number;
  description: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  returnUrl: string;
  cancelUrl: string;
}

export interface PayOSWebhookData {
  code: string;
  desc: string;
  data: {
    orderCode: number;
    amount: number;
    description: string;
    accountNumber: string;
    reference: string;
    transactionDateTime: string;
    currency: string;
    paymentLinkId: string;
    code: string;
    desc: string;
    counterAccountBankId: string;
    virtualAccountName: string;
    virtualAccountNumber: string;
  };
  signature: string;
}

/**
 * Create a PayOS payment link
 * @param paymentData - Payment data for PayOS
 * @returns PayOS payment link response
 */
export const createPaymentLink = async (paymentData: PayOSPaymentData) => {
  try {
    const paymentLinkData = {
      orderCode: paymentData.orderCode,
      amount: paymentData.amount,
      description: paymentData.description,
      items: paymentData.items,
      returnUrl: paymentData.returnUrl,
      cancelUrl: paymentData.cancelUrl,
    };

    const paymentLinkResponse = await payOS.createPaymentLink(paymentLinkData);
    return paymentLinkResponse;
  } catch (error) {
    console.error('Error creating PayOS payment link:', error);
    throw error;
  }
};

/**
 * Verify PayOS webhook signature
 * @param webhookData - Webhook data from PayOS
 * @returns boolean indicating if signature is valid
 */
export const verifyWebhookSignature = (webhookData: PayOSWebhookData): boolean => {
  try {
    return payOS.verifyPaymentWebhookData(webhookData);
  } catch (error) {
    console.error('Error verifying PayOS webhook signature:', error);
    return false;
  }
};

/**
 * Get payment information by order code
 * @param orderCode - Order code to get payment info for
 * @returns Payment information
 */
export const getPaymentInfo = async (orderCode: number) => {
  try {
    const paymentInfo = await payOS.getPaymentLinkInformation(orderCode);
    return paymentInfo;
  } catch (error) {
    console.error('Error getting PayOS payment info:', error);
    throw error;
  }
};

/**
 * Cancel a PayOS payment
 * @param orderCode - Order code to cancel
 * @returns Cancellation result
 */
export const cancelPayment = async (orderCode: number) => {
  try {
    const cancelResult = await payOS.cancelPaymentLink(orderCode);
    return cancelResult;
  } catch (error) {
    console.error('Error canceling PayOS payment:', error);
    throw error;
  }
};

/**
 * Generate a unique order code
 * @returns Unique order code
 */
export const generateOrderCode = (): number => {
  return Math.floor(Math.random() * 1000000) + 100000;
};

export default payOS;
