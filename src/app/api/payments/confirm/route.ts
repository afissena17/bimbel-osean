import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";
import { sendEmail, paymentSuccessTemplate } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = getTokenFromHeader(authHeader || undefined);
    if (!token) {
      return NextResponse.json(
        { error: "Token diperlukan" },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: "Token tidak valid" },
        { status: 401 }
      );
    }

    const { orderId, statusCode, transactionStatus } = await req.json();

    console.log("\n=== PAYMENT CONFIRMATION FROM SNAP CALLBACK ===");
    console.log("Order ID:", orderId);
    console.log("Status Code:", statusCode);
    console.log("Transaction Status:", transactionStatus);

    // Find payment by midtransOrderId
    const payment = await prisma.payment.findFirst({
      where: {
        midtransOrderId: orderId,
        userId: payload.userId,
      },
      include: {
        registration: true,
      },
    });

    if (!payment) {
      console.warn("❌ Payment not found for order:", orderId);
      return NextResponse.json(
        { error: "Pembayaran tidak ditemukan" },
        { status: 404 }
      );
    }

    console.log("✅ Payment found:", payment.id);

    // Determine payment status based on transaction status
    let paymentStatus = "PENDING";
    if (
      transactionStatus === "capture" ||
      transactionStatus === "settlement"
    ) {
      paymentStatus = "SUCCESS";
    } else if (transactionStatus === "pending") {
      paymentStatus = "PENDING";
    } else if (
      transactionStatus === "deny" ||
      transactionStatus === "cancel"
    ) {
      paymentStatus = "FAILED";
    } else if (transactionStatus === "expire") {
      paymentStatus = "EXPIRED";
    }

    console.log("Updating payment status to:", paymentStatus);

    // Update payment
    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: paymentStatus as "SUCCESS" | "PENDING" | "FAILED" | "EXPIRED",
        paidAt: paymentStatus === "SUCCESS" ? new Date() : null,
      },
      include: {
        registration: {
          include: {
            bimbelPackage: true,
          },
        },
      },
    });

    console.log("✅ Payment updated successfully. Status:", paymentStatus);

    // If payment successful, we send email but DO NOT verify registration.
    // Admin must manually verify.
    if (paymentStatus === "SUCCESS") {
      console.log("Payment successful. Attempting to send email to:", updatedPayment.registration.email);

      // Send payment success email
      try {
        await sendEmail(
          updatedPayment.registration.email,
          paymentSuccessTemplate(
            updatedPayment.registration.fullName,
            updatedPayment.amount,
            updatedPayment.registration.bimbelPackage.name
          )
        );
        console.log("✅ Payment success email sent to:", updatedPayment.registration.email);
      } catch (emailError: any) {
        console.error("❌ Failed to send payment email. Error:", emailError?.message || emailError);
      }
    }

    return NextResponse.json(
      {
        message: "Pembayaran berhasil dikonfirmasi",
        payment: updatedPayment,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Confirm payment error:", error.message);
    return NextResponse.json(
      { error: error.message || "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}
