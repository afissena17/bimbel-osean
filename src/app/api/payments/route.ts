import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTokenFromHeader, verifyToken } from "@/lib/jwt";
import { createMidtransTransaction } from "@/lib/midtrans";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || undefined;
    const token = getTokenFromHeader(authHeader);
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

    // Get user registration
    const registration = await prisma.registration.findUnique({
      where: { userId: payload.userId },
      include: {
        user: true,
        bimbelPackage: true,
      },
    });

    if (!registration) {
      return NextResponse.json(
        { error: "Pendaftaran tidak ditemukan" },
        { status: 404 }
      );
    }

    // Check if already paid
    const existingPayment = await prisma.payment.findFirst({
      where: {
        registrationId: registration.id,
        status: "SUCCESS",
      },
    });

    if (existingPayment) {
      return NextResponse.json(
        { error: "Anda sudah melakukan pembayaran" },
        { status: 400 }
      );
    }

    // Create order ID
    // Create shorter order ID (Max 50 chars)
    // Format: INV-[timestamp]-[random4chars]
    const shortUserId = payload.userId.slice(-4);
    const orderId = `INV-${Date.now()}-${shortUserId}`;

    // Get base URL from request headers
    const protocol = req.headers.get("x-forwarded-proto") || "http";
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "localhost:3000";
    const baseUrl = `${protocol}://${host}`;

    console.log("Base URL for callbacks:", baseUrl);

    // Create Midtrans transaction
    const midtransData = await createMidtransTransaction({
      orderId,
      amount: registration.bimbelPackage.price,
      customer: {
        first_name: registration.fullName,
        email: registration.email,
        phone: registration.phone,
      },
      items: [
        {
          id: registration.bimbelPackageId,
          name: registration.bimbelPackage.name,
          price: registration.bimbelPackage.price,
          quantity: 1,
        },
      ],
      baseUrl, // Pass base URL to midtrans
    });

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        registrationId: registration.id,
        userId: payload.userId,
        amount: registration.bimbelPackage.price,
        status: "PENDING",
        midtransOrderId: orderId,
        snapToken: midtransData.snapToken,
      },
    });

    return NextResponse.json(
      {
        message: "Transaksi berhasil dibuat",
        payment: {
          id: payment.id,
          snapToken: payment.snapToken,
          amount: payment.amount,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Create payment error:", error);
    return NextResponse.json(
      { error: error.message || "Terjadi kesalahan saat membuat transaksi" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || undefined;
    const token = getTokenFromHeader(authHeader);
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

    const payments = await prisma.payment.findMany({
      where: { userId: payload.userId },
      include: {
        registration: {
          include: {
            bimbelPackage: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ payments }, { status: 200 });
  } catch (error) {
    console.error("Get payments error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 }
    );
  }
}
