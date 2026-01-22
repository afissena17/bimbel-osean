// Buka browser console (F12) dan paste code ini untuk test webhook
const testWebhook = async () => {
  const orderId = "ORDER-test-" + Date.now();
  const statusCode = "200";
  const serverKey = "Mid-server-KEY-REDACTED"; // Ganti dengan key Anda

  // Hitung signature
  const crypto = require('crypto');
  const signature = crypto
    .createHash('sha512')
    .update(`${orderId}${statusCode}${serverKey}`)
    .digest('hex');

  const payload = {
    order_id: orderId,
    status_code: statusCode,
    signature_key: signature,
    transaction_status: "settlement",
    payment_type: "credit_card",
    gross_amount: "100000"
  };

  console.log("Testing webhook with payload:", payload);

  const response = await fetch('/api/webhooks/midtrans', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  console.log("Webhook response status:", response.status);
  const data = await response.json();
  console.log("Webhook response:", data);
};

testWebhook();
