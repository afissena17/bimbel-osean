import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyMidtransSignature } from "@/lib/midtrans";

const SERVER_KEY = process.env.MIDTRANS_SERVER_KEY || "";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      payment_type,
      transaction_id,
    } = body;

    // Verify signature
    const isValidSignature = verifyMidtransSignature(
      order_id,
      status_code,
      gross_amount,
      SERVER_KEY,
      signature_key
    );

    if (!isValidSignature) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    // Find payment
    const payment = await prisma.payment.findUnique({
      where: { midtransOrderId: order_id },
      include: { registration: true },
    });

    if (!payment) {
      return NextResponse.json(
        { error: "Payment not found" },
        { status: 404 }
      );
    }

    // Update payment status
    let newStatus: "SUCCESS" | "FAILED" | "PENDING" = "PENDING";

    if (transaction_status === "settlement" || status_code === "200") {
      newStatus = "SUCCESS";
    } else if (transaction_status === "deny" || status_code === "202") {
      newStatus = "FAILED";
    } else if (
      transaction_status === "cancel" ||
      status_code === "201"
    ) {
      newStatus = "FAILED";
    }

    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: newStatus,
        midtransTransactionId: transaction_id,
        paymentMethod: payment_type,
        paidAt: newStatus === "SUCCESS" ? new Date() : null,
      },
    });

    // If payment successful, we DO NOT automatically verify registration anymore.
    // Admin must manually verify it.
    // if (newStatus === "SUCCESS") {
    //   await prisma.registration.update({
    //     where: { id: payment.registrationId },
    //     data: {
    //       status: "VERIFIED",
    //       verifiedAt: new Date(),
    //     },
    //   });
    // }

    return NextResponse.json(
      { message: "Webhook processed successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
