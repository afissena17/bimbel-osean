import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { order_id, status_code, signature_key, transaction_status } = body;

    console.log("\n=== MIDTRANS WEBHOOK RECEIVED ===");
    console.log("Order ID:", order_id);
    console.log("Transaction Status:", transaction_status);
    console.log("Status Code:", status_code);
    console.log("Full Body:", body);

    // Verify signature
    const serverKey = process.env.MIDTRANS_SERVER_KEY || "";
    console.log("Server Key (first 10 chars):", serverKey.substring(0, 10) + "...");

    const expectedSignature = crypto
      .createHash("sha512")
      .update(`${order_id}${status_code}${serverKey}`)
      .digest("hex");

    console.log("Expected Signature:", expectedSignature);
    console.log("Received Signature:", signature_key);
    console.log("Signatures Match:", signature_key === expectedSignature);

    if (signature_key !== expectedSignature) {
      console.error("❌ INVALID SIGNATURE - Webhook rejected");
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    console.log("✅ Signature verified");

    // Update payment status based on transaction status
    let paymentStatus = "PENDING";

    if (
      transaction_status === "capture" ||
      transaction_status === "settlement"
    ) {
      paymentStatus = "SUCCESS";
    } else if (transaction_status === "pending") {
      paymentStatus = "PENDING";
    } else if (
      transaction_status === "deny" ||
      transaction_status === "cancel"
    ) {
      paymentStatus = "FAILED";
    } else if (transaction_status === "expire") {
      paymentStatus = "EXPIRED";
    }

    console.log("Payment Status to be set:", paymentStatus);

    // Find and update payment
    const payment = await prisma.payment.findFirst({
      where: { midtransOrderId: order_id },
    });

    console.log("Payment found:", !!payment, payment?.id);

    if (payment) {
      console.log("Updating payment:", {
        paymentId: payment.id,
        oldStatus: payment.status,
        newStatus: paymentStatus,
      });

      const updatedPayment = await prisma.payment.update({
        where: { id: payment.id },
        data: { 
          status: paymentStatus,
          paidAt: paymentStatus === "SUCCESS" ? new Date() : null,
        },
      });

      console.log("✅ Payment updated successfully:", updatedPayment);

      // Update registration status if payment is successful
      if (paymentStatus === "SUCCESS") {
        console.log("Updating registration to VERIFIED:", {
          registrationId: payment.registrationId,
        });

        const updatedReg = await prisma.registration.update({
          where: { id: payment.registrationId },
          data: { status: "VERIFIED" },
        });

        console.log("✅ Registration updated successfully:", updatedReg);
      }
    } else {
      console.warn("❌ Payment not found for order:", order_id);
    }

    return NextResponse.json({ message: "Webhook processed successfully" });
  } catch (error: any) {
    console.error("❌ Webhook error:", error.message);
    console.error(error);
    return NextResponse.json(
      { error: "Failed to process webhook" },
      { status: 500 }
    );
  }
}
