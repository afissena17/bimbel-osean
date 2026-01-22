import axios from "axios";

const CLIENT_KEY = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
const SERVER_KEY = process.env.MIDTRANS_SERVER_KEY;

interface MidtransItem {
  id: string;
  price: number;
  quantity: number;
  name: string;
}

interface MidtransCustomerDetails {
  first_name: string;
  last_name?: string;
  email: string;
  phone: string;
  billing_address?: {
    first_name?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    postal_code?: string;
    country_code?: string;
  };
}

/**
 * Create Midtrans transaction and get Snap token
 */
export async function createMidtransTransaction(options: {
  orderId: string;
  amount: number;
  customer: MidtransCustomerDetails;
  items?: MidtransItem[];
  baseUrl?: string;
}) {
  const { orderId, amount, customer, items, baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000" } = options;

  const snapToken = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;

  try {
    const response = await axios.post(
      "https://app.sandbox.midtrans.com/snap/v1/transactions",
      {
        transaction_details: {
          order_id: orderId,
          gross_amount: amount,
        },
        customer_details: customer,
        items: items || [
          {
            id: "bimbel-package",
            price: amount,
            quantity: 1,
            name: "Paket Bimbel",
          },
        ],
        enabled_payments: [
          "credit_card",
          "bca_va",
          "bni_va",
          "bri_va",
          "permata_va",
          "mandiri_bill",
          "gopay",
          "shopeepay",
          "other_va",
        ],
        credit_card: {
          secure: true,
        },
        callbacks: {
          finish: `${baseUrl}/dashboard`,
          error: `${baseUrl}/payment?error=true`,
          pending: `${baseUrl}/payment?pending=true`,
        },
        notification_url: `${baseUrl}/api/webhooks/midtrans`,
      },
      {
        headers: {
          Authorization: `Basic ${Buffer.from(`${SERVER_KEY}:`).toString(
            "base64"
          )}`,
          "Content-Type": "application/json",
        },
      }
    );

    return {
      snapToken: response.data.token,
      redirectUrl: response.data.redirect_url,
    };
  } catch (error) {
    console.error("Midtrans error:", error);
    throw new Error("Failed to create Midtrans transaction");
  }
}

/**
 * Get transaction status from Midtrans
 */
export async function getMidtransTransactionStatus(orderId: string) {
  try {
    const response = await axios.get(
      `https://app.sandbox.midtrans.com/snap/v1/transactions/${orderId}/status`,
      {
        headers: {
          Authorization: `Basic ${Buffer.from(`${SERVER_KEY}:`).toString(
            "base64"
          )}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Failed to get transaction status:", error);
    throw error;
  }
}

/**
 * Verify Midtrans signature
 */
export function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  serverKey: string,
  signature: string
): boolean {
  const crypto = require("crypto");
  const data = `${orderId}${statusCode}${grossAmount}${serverKey}`;
  const hash = crypto.createHash("sha512").update(data).digest("hex");
  return hash === signature;
}
